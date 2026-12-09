import * as React from 'react';
import { LayoutChangeEvent, View } from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FlashListProps } from '@shopify/flash-list';
import { FlatList } from 'react-native-gesture-handler';
import { useDispatch, useSelector } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';
import { Placeholder, PlaceholderLine, PlaceholderMedia } from 'rn-placeholder';

import { I18n } from '~/app/i18n';
import { screenOptions } from '~/app/navigation/util';
import { getStore, IGlobalState } from '~/app/store';
import { SingleAvatar } from '~/framework/components/avatar';
import { AvatarSizes } from '~/framework/components/avatar/styles';
import GhostButton from '~/framework/components/buttons/ghost';
import { RichEditorViewer } from '~/framework/components/inputs/rich-text/viewer';
import { RichEditorViewerProps } from '~/framework/components/inputs/rich-text/viewer/types';
import type { H5PHost } from '~/framework/components/media/h5p-viewer';
import { BottomSheetModalMethods } from '~/framework/components/modals/bottom-sheet';
import { BodyBoldText, HeadingMText, SmallText, TextSizeStyle } from '~/framework/components/text';
import { ContentLoader, ContentLoaderProps } from '~/framework/hooks/loader';
import { useAudience } from '~/framework/modules/audience';
import { ResourceWithCommentsTemplate } from '~/framework/modules/comments';
import { CommentsTreeProps } from '~/framework/modules/comments/components/comments-tree';
import PageHeader from '~/framework/modules/wiki/components/page-header';
import { PageHeaderPlaceholder } from '~/framework/modules/wiki/components/page-header/component';
import { HeaderStatus } from '~/framework/modules/wiki/components/page-header/types';
import PageListBottomSheet from '~/framework/modules/wiki/components/page-list/page-list-bottom-sheet';
import SelectButton from '~/framework/modules/wiki/components/select-button';
import { Wiki, WikiPage } from '~/framework/modules/wiki/model';
import { wikiAudienceConfig } from '~/framework/modules/wiki/module-config';
import { WikiNavigationParams, wikiRouteNames } from '~/framework/modules/wiki/navigation';
import service from '~/framework/modules/wiki/service';
import { actions, selectors, WikiAction, WikiPageAction } from '~/framework/modules/wiki/store';

import styles from './styles';
import type { WikiReaderScreen } from './types';

export const computeNavBar = screenOptions<'wiki/reader'>(
  ({ route }: NativeStackScreenProps<WikiNavigationParams, typeof wikiRouteNames.reader>) => {
    const wikiPageData = selectors.page(route.params.pageId)(getStore().getState());
    return {
      animationTypeForReplace: route.params.reverseAnimation ? 'pop' : 'push',
      title: wikiPageData?.title ?? '',
    };
  },
);

/**
 * PLACEHOLDERS
 */

const WikiReaderPageSelectPlaceholder = () => (
  <Placeholder>
    <View style={styles.selectButtonWrapper} testID="page-select-button-loader">
      {/* <PlaceholderLine noMargin height={BUTTON_PLACEHOLDER_HEIGHT} /> */}
    </View>
  </Placeholder>
);

const WikiReaderHeaderPlaceholder = () => (
  <Placeholder>
    <PageHeaderPlaceholder>
      <PlaceholderLine
        noMargin
        height={TextSizeStyle.Bigger.lineHeight}
        style={styles.headerPlaceholderTitle}
        testID="page-title-loader"
      />
      <View style={styles.headerAuthorInfo}>
        <PlaceholderMedia isRound size={AvatarSizes.sm} style={styles.headerPlaceholderAvatar} testID="page-author-avatar-loader" />
        <View style={styles.headerAuthorInfoText} testID="page-author-info-loader">
          <PlaceholderLine width={70} noMargin height={TextSizeStyle.Medium.lineHeight - 4} style={styles.headerPlaceholderInfo} />
          <PlaceholderLine width={40} noMargin height={TextSizeStyle.Normal.lineHeight - 4} style={styles.headerPlaceholderInfo} />
        </View>
      </View>
    </PageHeaderPlaceholder>
  </Placeholder>
);

const WikiReaderContentPlaceholder = () => (
  <View style={styles.content}>
    <Placeholder>
      <View style={styles.contentLoader} testID="page-content-loader">
        <PlaceholderLine noMargin height={TextSizeStyle.Big.lineHeight} />
        <PlaceholderLine noMargin height={TextSizeStyle.Big.lineHeight} />
        <PlaceholderLine noMargin height={TextSizeStyle.Big.lineHeight} width={70} />
      </View>
    </Placeholder>
  </View>
);
const WikiReaderScreenPlaceholder = () => (
  <View style={styles.loader}>
    <WikiReaderPageSelectPlaceholder />
    <WikiReaderHeaderPlaceholder />
    <WikiReaderContentPlaceholder />
  </View>
);

const WikiReaderPlaceholderWithData = () => (
  <View style={styles.loader}>
    <WikiReaderContentPlaceholder />
  </View>
);

const WikiPageNavigationWrapper = ({
  children,
  onGoToPage,
  page,
  wiki,
}: React.PropsWithChildren<{ page: WikiPage; wiki: Wiki; onGoToPage: (id: WikiPage['id'], reverse?: boolean) => void }>) => {
  const pageListBottomSheetRef = React.useRef<BottomSheetModalMethods>(null);
  const openPagesBottomSheet = React.useCallback(() => {
    pageListBottomSheetRef.current?.present();
  }, []);
  const [buttonHeight, setButtonHeight] = React.useState<number | null>(null);
  const onSelectButtonLayout = React.useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    setButtonHeight(height);
  }, []);

  const selectButtonWrapperHeight = React.useMemo(() => {
    if (buttonHeight) return buttonHeight + styles.selectButtonWrapper.marginVertical * 2;
  }, [buttonHeight]);
  return (
    <>
      <SelectButton
        text={I18n.get('wiki-select-page-button')}
        action={openPagesBottomSheet}
        iconLeft="ui-text-page"
        iconRight="ui-unfold"
        wrapperStyle={styles.selectButtonWrapper}
        testID="page-select-button"
        onLayout={onSelectButtonLayout}
      />
      <PageHeader status={page.isVisible ? HeaderStatus.VISIBLE : HeaderStatus.HIDDEN}>
        <HeadingMText testID="page-title">{page.title}</HeadingMText>
        <View style={styles.headerAuthorInfo}>
          <SingleAvatar userId={page.updaterId ?? page.creatorId} size="sm" testID="page-author-avatar" border />
          <View style={styles.headerAuthorInfoText}>
            <BodyBoldText numberOfLines={1} testID="page-author-name">
              {page.updaterName ?? page.creatorName}
            </BodyBoldText>
            <SmallText numberOfLines={1} testID="page-date">
              {I18n.get('wiki-page-published-at', { date: I18n.date(page.updatedAt ?? page.createdAt) })}
            </SmallText>
          </View>
        </View>
      </PageHeader>
      {children}
      <PageListBottomSheet
        currentPageId={page.id}
        ListComponent={FlatList}
        onPress={onGoToPage}
        ref={pageListBottomSheetRef}
        additionalTopInset={selectButtonWrapperHeight}
        wikiData={wiki}
      />
    </>
  );
};

const WikiReaderContent = ({
  activitySurface,
  onGoToPage,
  onLoad,
  pageId,
  resourceId,
}: Pick<WikiReaderScreen.NavParams, 'activitySurface' | 'pageId' | 'resourceId'> &
  Pick<RichEditorViewerProps, 'onLoad'> & {
    onGoToPage: (id: WikiPage['id'], reverse?: boolean) => void;
  }) => {
  const wiki = useSelector(selectors.wiki(resourceId))!;
  const page = useSelector(selectors.page(pageId));

  const pageIndex = React.useMemo(() => wiki.pages.findIndex(p => p.id === page.id), [page, wiki.pages]);
  const prevPageId = React.useMemo(() => (pageIndex > 0 ? wiki.pages.at(pageIndex - 1)?.id : undefined), [pageIndex, wiki.pages]);
  const nextPageId = React.useMemo(
    () => (pageIndex !== -1 ? wiki.pages.at(pageIndex + 1)?.id : undefined),
    [pageIndex, wiki.pages],
  );
  // The wiki being read hosts the activities of its pages: rights and pinned version come from it
  const activityHost = React.useMemo<H5PHost>(() => ({ application: 'wiki', resourceId: wiki.assetId }), [wiki.assetId]);

  return (
    <WikiPageNavigationWrapper wiki={wiki} page={page} onGoToPage={onGoToPage}>
      <View style={styles.content} testID="page-content">
        <RichEditorViewer activityHost={activityHost} activitySurface={activitySurface} content={page.content} onLoad={onLoad} />
      </View>
      <View style={styles.bottomNavigation}>
        <GhostButton
          outline
          iconLeft="ui-arrowLeft"
          disabled={!prevPageId}
          testID="previous-page-button"
          text={I18n.get('wiki-page-previous')}
          action={() => {
            onGoToPage(prevPageId!, true);
          }}
        />
        <GhostButton
          style={styles.bottomNavigationRight}
          outline
          iconRight="ui-arrowRight"
          disabled={!nextPageId}
          testID="next-page-button"
          text={I18n.get('wiki-page-next')}
          action={() => {
            onGoToPage(nextPageId!);
          }}
        />
      </View>
    </WikiPageNavigationWrapper>
  );
};

export function WikiReaderScreenLoaded({
  navigation,
  refreshControl,
  route,
  route: {
    params: { activitySurface, pageId, resourceId },
  },
}: WikiReaderScreen.AllProps & { refreshControl: FlashListProps<any>['refreshControl'] }) {
  const wiki = useSelector(selectors.wiki(resourceId));
  const page = useSelector(selectors.page(pageId));

  const switchToPage = React.useCallback(
    (id: WikiPage['id'], reverse?: boolean) => {
      navigation.replace(wikiRouteNames.reader, { activitySurface, pageId: id, resourceId, reverseAnimation: reverse });
    },
    [activitySurface, navigation, resourceId],
  );
  const [loaded, setLoaded] = React.useState(false);
  const onLoad = React.useCallback(() => {
    setLoaded(true);
  }, []);
  const renderPlaceholder = React.useCallback(
    () => (
      <WikiPageNavigationWrapper onGoToPage={switchToPage} page={page} wiki={wiki}>
        <WikiReaderPlaceholderWithData />
      </WikiPageNavigationWrapper>
    ),
    [page, switchToPage, wiki],
  );
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, any, WikiAction | WikiPageAction>>();

  const [autoScrollItem, setAutoScrollItem] = React.useState<ArrayElement<CommentsTreeProps['data']>['id'] | undefined>(undefined);

  const refreshPage = React.useCallback(async () => {
    const newPageData = await service.page.get({ id: resourceId, pageId: pageId });
    dispatch(actions.loadPage(resourceId, newPageData));
  }, [dispatch, pageId, resourceId]);

  const canAddComment = wiki.rights.findIndex(e => e === 'comment' || e === 'creator') !== -1;
  const onSubmit = React.useCallback<NonNullable<CommentsTreeProps['onSubmit']>>(
    async (data, replyTo) => {
      const { _id: newCommentId } = await service.page.postComment({ id: wiki.assetId, pageId: page.id }, data.content, replyTo);
      await refreshPage();
      setAutoScrollItem(newCommentId);
    },
    [page.id, refreshPage, wiki.assetId],
  );

  const onEdit = React.useCallback<NonNullable<CommentsTreeProps['onEdit']>>(
    async (data, id) => {
      await service.page.editComment({ id: wiki.assetId, pageId: page.id }, id, data.content);
      await refreshPage();
    },
    [page.id, refreshPage, wiki.assetId],
  );

  const onDelete = React.useCallback<NonNullable<CommentsTreeProps['onDelete']>>(
    async id => {
      await service.page.deleteComment({ id: wiki.assetId, pageId: page.id }, id);
      await refreshPage();
    },
    [page.id, refreshPage, wiki.assetId],
  );

  return (
    <>
      <ResourceWithCommentsTemplate
        navigation={navigation}
        route={route}
        canAddComment={canAddComment}
        canAddReply
        data={page.comments}
        onSubmit={onSubmit}
        onEdit={onEdit}
        onDelete={onDelete}
        focusItem={autoScrollItem}
        refreshControl={refreshControl}
        ListHeaderComponent={
          <WikiReaderContent
            activitySurface={activitySurface}
            onGoToPage={switchToPage}
            pageId={pageId}
            resourceId={resourceId}
            onLoad={onLoad}
          />
        }
      />
      {!loaded && <View style={styles.webViewPlaceholder}>{renderPlaceholder()}</View>}
    </>
  );
}

export default function WikiReaderScreen({
  navigation,
  route,
  route: {
    params: { pageId, resourceId },
  },
  ...props
}: WikiReaderScreen.AllProps) {
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, any, WikiAction | WikiPageAction>>();

  const { markView } = useAudience({ ...wikiAudienceConfig, resourceId: pageId });

  const loadContent: ContentLoaderProps['loadContent'] = React.useCallback(async () => {
    const newWikiData = await service.wiki.get({ id: resourceId });
    const newPageData = await service.page.get({ id: resourceId, pageId: pageId });
    dispatch(actions.loadWiki(newWikiData));
    dispatch(actions.loadPage(resourceId, newPageData));
    navigation.setOptions({ title: newPageData.title });
    markView();
  }, [resourceId, pageId, dispatch, navigation, markView]);

  const renderContent = React.useCallback<NonNullable<ContentLoaderProps['renderContent']>>(
    refreshControl => <WikiReaderScreenLoaded navigation={navigation} route={route} refreshControl={refreshControl} {...props} />,
    [navigation, props, route],
  );

  return <ContentLoader loadContent={loadContent} renderContent={renderContent} renderLoading={WikiReaderScreenPlaceholder} />;
}
