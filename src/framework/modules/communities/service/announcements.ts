import { CollectionDto, CollectionSubmissionDto } from '@edifice.io/collect-client-rest-rn';
import {
  AnnouncementClient,
  AnnouncementSearchType,
  AnnouncementType,
  CollectAnnouncementDto,
  HomeworkAnnouncementDto,
  InformationAnnouncementDto,
  MembershipRole,
  PageMetadataDto,
  SearchAnnouncementDto,
} from '@edifice.io/community-client-rest-rn';
import { Temporal } from '@js-temporal/polyfill';

import { AudienceProps } from '~/framework/modules/audience/components/types';
import { audienceService } from '~/framework/modules/audience/service';
import { toMedia } from '~/framework/modules/communities/adapter';
import moduleConfig from '~/framework/modules/communities/module-config';
import { getCollectionsByCollectId, getOpenCollectsCount } from '~/framework/modules/communities/service/collections';
import { Media } from '~/framework/modules/media';
import { sessionApi } from '~/framework/util/transport';

export const ANNOUNCEMENT_AUDIENCE_REFERER = {
  module: moduleConfig.name,
  resourceType: 'announcement',
};

const SUPPORTED_ANNOUNCEMENT_TYPES: AnnouncementType[] = [
  AnnouncementType.INFORMATION,
  AnnouncementType.HOMEWORK,
  AnnouncementType.HOMEWORK_TO_SUBMIT,
  AnnouncementType.DOCUMENT_REQUEST,
  // Deprecated, kept for retro-compatibility
  AnnouncementType.COLLECT,
];

interface AnnouncementDetailsBase<IdType extends string | number> {
  audience?: AudienceProps['infosReactions'];
  author: {
    userId: string;
    username: string;
  };
  content?: string;
  date?: Temporal.Instant;
  media?: Media[];
  resourceId: IdType;
}

export interface InformationAnnouncementDetails<IdType extends string | number> extends AnnouncementDetailsBase<IdType> {
  type: AnnouncementType.INFORMATION;
}

export interface CollectAnnouncementDetails<IdType extends string | number> extends AnnouncementDetailsBase<IdType> {
  collectId: number;
  collection?: CollectionDto;
  submission?: CollectionSubmissionDto;
  type: AnnouncementType.COLLECT | AnnouncementType.DOCUMENT_REQUEST | AnnouncementType.HOMEWORK_TO_SUBMIT;
}

export interface HomeworkAnnouncementDetails<IdType extends string | number> extends AnnouncementDetailsBase<IdType> {
  dueDate: Temporal.Instant;
  title: string;
  type: AnnouncementType.HOMEWORK;
}

export type AnnouncementDetails<IdType extends string | number> =
  | InformationAnnouncementDetails<IdType>
  | CollectAnnouncementDetails<IdType>
  | HomeworkAnnouncementDetails<IdType>;

type SupportedAnnouncementDto = InformationAnnouncementDto | CollectAnnouncementDto | HomeworkAnnouncementDto;

const isCollectAnnouncement = (announcement: SupportedAnnouncementDto): announcement is CollectAnnouncementDto =>
  'collectId' in announcement;

const isHomeworkAnnouncement = (announcement: SupportedAnnouncementDto): announcement is HomeworkAnnouncementDto =>
  announcement.type === AnnouncementType.HOMEWORK;

// The API sends ISO strings even though the DTOs type them as Date.
const toInstant = (date: Date): Temporal.Instant => Temporal.Instant.from(date as unknown as string);

export const getAnnouncementsDetails = async (
  communityId: number,
  page: number,
  size: number,
  type: AnnouncementSearchType = AnnouncementSearchType.ALL,
  userRole?: MembershipRole,
): Promise<{ announcements: AnnouncementDetails<number>[]; total: number }> => {
  const baseQueryParams: SearchAnnouncementDto = {
    page: page + 1,
    size,
    supportedTypes: SUPPORTED_ANNOUNCEMENT_TYPES,
    type,
  };

  const { items, meta } = (await sessionApi(moduleConfig, AnnouncementClient).getAnnouncements(communityId, baseQueryParams)) as {
    items: SupportedAnnouncementDto[];
    meta: PageMetadataDto;
  };

  const collectIds = [...new Set(items.filter(isCollectAnnouncement).map(i => i.collectId))];
  const { adminCollections, memberSubmissions } = await getCollectionsByCollectId(collectIds, userRole);

  // Audience data is only needed for information announcements
  const informationIds = items.filter(i => i.type === AnnouncementType.INFORMATION).map(i => i.id.toString());
  const reactions = informationIds.length
    ? await audienceService.reaction.getSummary(
        ANNOUNCEMENT_AUDIENCE_REFERER.module,
        ANNOUNCEMENT_AUDIENCE_REFERER.resourceType,
        informationIds,
      )
    : undefined;

  const announcements: AnnouncementDetails<number>[] = items.map(e => {
    const base = {
      author: {
        userId: e.author.entId,
        username: e.author.displayName,
      },
      date: toInstant(e.modificationDate ?? e.publicationDate),
      resourceId: e.id,
    };

    if (isCollectAnnouncement(e)) {
      return {
        ...base,
        collectId: e.collectId,
        collection: adminCollections.get(e.collectId),
        submission: memberSubmissions.get(e.collectId),
        type: e.type as CollectAnnouncementDetails<number>['type'],
      };
    }

    if (isHomeworkAnnouncement(e)) {
      return {
        ...base,
        content: e.content,
        date: toInstant(e.publicationDate),
        dueDate: toInstant(e.dueDate),
        media: e.media?.map(toMedia) ?? [],
        title: e.title,
        type: AnnouncementType.HOMEWORK,
      };
    }

    const resourceReactions = reactions?.reactionsByResource[e.id];

    return {
      ...base,
      audience: resourceReactions
        ? {
            total: resourceReactions.totalReactionsCounter,
            types: resourceReactions.reactionTypes,
            userReaction: resourceReactions.userReaction,
          }
        : undefined,
      content: e.content,
      media: e.media?.map(toMedia) ?? [],
      type: AnnouncementType.INFORMATION,
    };
  });

  return { announcements, total: meta.totalItems };
};

const TO_DO_PAGE_SIZE = 100;

/**
 * @returns the number of announcements still to do: the open collects, plus the homeworks whose due date is not passed.
 * A homework has no submission, so only its due date can take it out of the count.
 */
export const getCommunityToDoCount = async (communityId: number, userRole?: MembershipRole): Promise<number> => {
  const client = sessionApi(moduleConfig, AnnouncementClient);
  const getToDoPage = (page: number) =>
    client.getAnnouncements(communityId, {
      page,
      size: TO_DO_PAGE_SIZE,
      supportedTypes: SUPPORTED_ANNOUNCEMENT_TYPES,
      type: AnnouncementSearchType.TO_DO,
    }) as Promise<{ items: (CollectAnnouncementDto | HomeworkAnnouncementDto)[]; meta: PageMetadataDto }>;

  const { items, meta } = await getToDoPage(1);
  const nextPages = await Promise.all(Array.from({ length: Math.max(0, meta.totalPages - 1) }, (v, i) => getToDoPage(i + 2)));
  const toDoAnnouncements = [items, ...nextPages.map(page => page.items)].flat();

  const collectIds = [...new Set(toDoAnnouncements.filter(isCollectAnnouncement).map(item => item.collectId))];
  const now = Temporal.Now.instant();
  const upcomingHomeworks = toDoAnnouncements.filter(
    item => isHomeworkAnnouncement(item) && Temporal.Instant.compare(toInstant(item.dueDate), now) > 0,
  );

  return (await getOpenCollectsCount(collectIds, userRole)) + upcomingHomeworks.length;
};
