import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, Platform, RefreshControl, View } from 'react-native';

import type { StaticScreenProps } from '@react-navigation/native';
import moment from 'moment';

import { defineScreen, headerMenu, headerRightActions, menuAction, useConfirmRemove, useNavigation } from '~/app/navigation-new';
import theme from '~/app/theme';
import BottomEditorSheet from '~/framework/components/BottomEditorSheet';
import { ResourceView } from '~/framework/components/card';
import CardFooter from '~/framework/components/card/footer';
import CardTopContent from '~/framework/components/card/top-content';
import CommentField, { InfoCommentField } from '~/framework/components/commentField';
import { UI_SIZES } from '~/framework/components/constants';
import { EmptyContentScreen } from '~/framework/components/empty-screens';
import { KeyboardAvoidingView } from '~/framework/components/keyboard';
import FlatList from '~/framework/components/list/flat-list';
import ScrollView from '~/framework/components/scrollView';
import { CaptionItalicText, HeadingSText } from '~/framework/components/text';
import { TextAvatar } from '~/framework/components/textAvatar';
import {
  deleteNewsComment,
  deleteNewsItem,
  editNewsComment,
  getNewsComments,
  getNewsItem,
  markNewsViewed,
  publishNewsComment,
} from '~/framework/modules/news/actions';
import NewsPlaceholderDetails from '~/framework/modules/news/components/placeholder/details';
import ThumbnailThread from '~/framework/modules/news/components/thumbnail-thread';
import { NewsCommentItem, NewsItem, NewsThreadItemReduce } from '~/framework/modules/news/model';
import { canCommentNews, canDeleteNews, isThreadManager } from '~/framework/modules/news/model/business';
import { displayDate, today } from '~/framework/util/date';
import { AsyncPagedLoadingState } from '~/framework/util/redux/asyncPaged';
import { commentsString } from '~/framework/util/string';
import { withSession } from '~/modules/auth/hoc';
import HtmlContentView from '~/ui/HtmlContentView';
import { I18n } from '~/util/i18n';

import styles from './styles';
import { NewsDetailsHeaderProps, NewsDetailsScreenNavParams } from './types';

const NewsDetailsHeader = React.memo(({ commentsCount, news, thread }: NewsDetailsHeaderProps) => {
  return (
    <ResourceView
      header={
        <CardTopContent
          image={<ThumbnailThread icon={thread.icon} square />}
          text={thread.title}
          {...(news.headline ? { statusColor: theme.palette.complementary.orange.regular, statusIcon: 'ui-star-filled' } : null)}
          style={styles.detailsHeaderTopContent}
        />
      }
      customHeaderStyle={styles.detailsHeader}
      footer={<CardFooter icon="ui-messageInfo" text={commentsString(commentsCount)} />}
      style={styles.ressourceView}>
      <CaptionItalicText style={styles.detailsDate}>
        {moment(news.modified).isAfter(news.created)
          ? `${displayDate(news.modified) + I18n.get('news-details-modified')}`
          : displayDate(news.modified)}
      </CaptionItalicText>
      <HeadingSText>{news.title}</HeadingSText>
      <TextAvatar
        text={news.owner.displayName}
        userId={news.owner.id}
        isHorizontal
        size={UI_SIZES.elements.icon.default}
        viewStyle={styles.detailsOwner}
      />
      <HtmlContentView html={news.content} />
    </ResourceView>
  );
});

const NewsDetailsScreen = withSession<StaticScreenProps<NewsDetailsScreenNavParams>>(function ({ route, session }) {
  const navigation = useNavigation();

  const [news, setNews] = useState<NewsItem>();
  const [thread, setThread] = useState<NewsThreadItemReduce>();
  const [comments, setComments] = useState<NewsCommentItem[]>();
  const [commentsCount, setCommentsCount] = useState<number>(0);
  const [showPlaceholder, setShowPlaceholder] = useState<boolean>(true);
  const [loadingState, setLoadingState] = useState<AsyncPagedLoadingState>(AsyncPagedLoadingState.PRISTINE);
  const [infoComment, setInfoComment] = useState<InfoCommentField>({ changed: false, isPublication: false, type: '', value: '' });
  const [indexEditingComment, setIndexEditingComment] = useState<number | undefined>(undefined);
  const [listHeight, setListHeight] = useState<number>(0);
  const hasCountedViewRef = useRef<boolean>(false);

  const isManager = useMemo(() => isThreadManager(thread, session.user.id), [thread, session]);
  const hasPermissionDelete = useMemo(() => canDeleteNews(news, thread, session.user.id), [news, thread, session]);
  const hasPermissionComment = useMemo(() => canCommentNews(news, session.user.id), [news, session]);

  const flatListRef: { current: any } = useRef<typeof FlatList>(null);

  const commentFieldRefs = useRef<Record<number, any>>({});

  const getComments = useCallback(
    async (newsInfo: NewsItem) => {
      const newsItemComments = await getNewsComments(session, newsInfo.id);
      setComments(newsItemComments);

      setCommentsCount(newsItemComments?.length ?? 0);
    },
    [session],
  );

  const onRefresh = useCallback(
    async (infoId: number) => {
      try {
        const data = await getNewsItem(session, infoId);
        setNews(data.news);
        setThread(data.thread);
        await getComments(data.news);
      } catch {
        setLoadingState(AsyncPagedLoadingState.REFRESH_FAILED);
        // For `init`, which shows the error screen
        throw new Error();
      }
    },
    [getComments, session],
  );

  const init = useCallback(async () => {
    try {
      if (route.params.news && route.params.thread) {
        setNews(route.params.news);
        setThread(route.params.thread);
        await getComments(route.params.news);
      } else if (route.params.infoId !== undefined && !Number.isNaN(route.params.infoId)) {
        // Opened from a notification (see `intents.ts`)
        await onRefresh(route.params.infoId);
      } else {
        setLoadingState(AsyncPagedLoadingState.INIT_FAILED);
        throw new Error();
      }

      setShowPlaceholder(false);
      setLoadingState(AsyncPagedLoadingState.DONE);
    } catch {
      setShowPlaceholder(false);
      setLoadingState(AsyncPagedLoadingState.INIT_FAILED);
    }
  }, [getComments, onRefresh, route.params.infoId, route.params.news, route.params.thread]);

  const showAlertError = useCallback(() => {
    Alert.alert(I18n.get('news-details-error-title'), I18n.get('news-details-error-text'));
  }, []);

  const onNewInfoDelete = React.useCallback(async () => {
    if (!news?.id) return;
    try {
      await deleteNewsItem(session, news.id);
      navigation.goBack();
    } catch {
      showAlertError();
    }
  }, [navigation, news, session, showAlertError]);

  const doDeleteNews = useCallback(() => {
    Alert.alert(I18n.get('news-details-deletion-title'), I18n.get('news-details-deletion-text'), [
      {
        style: 'default',
        text: I18n.get('common-cancel'),
      },
      {
        onPress: onNewInfoDelete,
        style: 'destructive',
        text: I18n.get('common-delete'),
      },
    ]);
  }, [onNewInfoDelete]);

  const onDeleteComment = React.useCallback(
    commentId => async () => {
      try {
        if (news) {
          if (indexEditingComment !== undefined) setIndexEditingComment(undefined);
          await deleteNewsComment(session, news?.id, commentId);
          await getComments(news);
        }
      } catch {
        showAlertError();
      }
    },
    [news, indexEditingComment, getComments, session, showAlertError],
  );

  const doDeleteComment = useCallback(
    async commentId => {
      Alert.alert(I18n.get('news-details-deletion'), I18n.get('news-details-deleteconfirmation'), [
        {
          style: 'default',
          text: I18n.get('common-cancel'),
        },
        {
          onPress: onDeleteComment(commentId),
          style: 'destructive',
          text: I18n.get('common-delete'),
        },
      ]);
    },
    [onDeleteComment],
  );

  const doPublishComment = useCallback(
    newsItem => async (comment: string) => {
      try {
        await publishNewsComment(session, newsItem?.id, comment);
        await getComments(newsItem);

        setTimeout(() => {
          flatListRef.current?.scrollToOffset({
            offset: listHeight,
          });
        }, 100);
      } catch {
        showAlertError();
      }
    },
    [getComments, listHeight, session, showAlertError],
  );

  const doEditComment = useCallback(
    async (newsItem, comment, commentId) => {
      try {
        await editNewsComment(session, newsItem?.id, comment, commentId);
        await getComments(newsItem);
        setIndexEditingComment(undefined);
      } catch {
        showAlertError();
      }
    },
    [getComments, session, showAlertError],
  );

  const onInitRefresh = React.useCallback(() => {
    init();
  }, [init]);

  const handlePublishEditComment = React.useCallback(
    (commentValue, commentId) => {
      doEditComment(news, commentValue, commentId);
    },
    [doEditComment, news],
  );

  const handleChangeInfoComment = React.useCallback(data => {
    setInfoComment(() => ({ ...data }));
  }, []);

  const handleCommentFieldRef = React.useCallback(
    commentId => element => {
      commentFieldRefs.current[commentId] = element;
    },
    [],
  );

  const onExtractKey = React.useCallback(item => item.id.toString(), []);

  const renderError = useCallback(() => {
    return (
      <ScrollView
        refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.REFRESH} onRefresh={onInitRefresh} />}>
        <EmptyContentScreen />
      </ScrollView>
    );
  }, [onInitRefresh, loadingState]);

  const renderFooter = useCallback(() => {
    return hasPermissionComment && indexEditingComment === undefined ? (
      <BottomEditorSheet
        onPublishComment={doPublishComment(news)}
        isPublishingComment={false}
        onChangeText={handleChangeInfoComment}
      />
    ) : (
      <View />
    );
  }, [doPublishComment, handleChangeInfoComment, hasPermissionComment, indexEditingComment, news]);

  const renderNewsDetails = useCallback(() => {
    if (news && thread) {
      return <NewsDetailsHeader news={news} thread={thread} commentsCount={commentsCount} />;
    }
  }, [news, thread, commentsCount]);

  const handleEditComments = React.useCallback(
    (comment: NewsCommentItem) => () => {
      const otherComments = comments?.filter(commentItem => commentItem.id !== comment.id);
      otherComments?.forEach(otherBlogPostComment => {
        commentFieldRefs.current[otherBlogPostComment.id]?.setIsEditingFalse();
      });
      const commentIndex = comments?.findIndex(c => c.id === comment.id);

      if (Platform.OS !== 'ios') {
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: commentIndex,
            viewPosition: 1,
          });
        }, 100);
      }

      setIndexEditingComment(commentIndex);
    },
    [comments],
  );

  const renderComment = useCallback(
    ({ item }: { item: NewsCommentItem }) => {
      return (
        <CommentField
          ref={handleCommentFieldRef(item.id)}
          index={item.id}
          isPublishingComment={false}
          onPublishComment={handlePublishEditComment}
          onDeleteComment={doDeleteComment}
          onChangeText={handleChangeInfoComment}
          editCommentCallback={handleEditComments(item)}
          comment={item.comment}
          commentId={item.id}
          commentAuthorId={item.owner}
          commentAuthor={item.username}
          commentDate={item.created}
          isManager={isManager}
        />
      );
    },
    [doDeleteComment, handleChangeInfoComment, handleCommentFieldRef, handleEditComments, handlePublishEditComment, isManager],
  );

  const handleRefresh = React.useCallback(() => {
    if (news?.id === undefined) return;
    // A failure is already shown by `onRefresh` (error screen)
    onRefresh(news.id).catch(() => undefined);
  }, [news, onRefresh]);

  const renderPage = useCallback(() => {
    if (
      loadingState === AsyncPagedLoadingState.INIT_FAILED ||
      loadingState === AsyncPagedLoadingState.REFRESH_FAILED ||
      (news?.expirationDate && today().isAfter(news.expirationDate))
    ) {
      return renderError();
    }

    return (
      <>
        <FlatList
          ref={flatListRef}
          initialNumToRender={comments ? comments.length : 0}
          keyboardShouldPersistTaps="handled"
          keyExtractor={onExtractKey}
          data={comments}
          ListHeaderComponent={renderNewsDetails}
          removeClippedSubviews={false}
          renderItem={renderComment}
          onContentSizeChange={(_width, height) => setListHeight(height)}
          refreshControl={<RefreshControl refreshing={loadingState === AsyncPagedLoadingState.REFRESH} onRefresh={handleRefresh} />}
        />
        {renderFooter()}
      </>
    );
  }, [comments, onExtractKey, handleRefresh, renderComment, loadingState, news, renderError, renderFooter, renderNewsDetails]);

  useLayoutEffect(() => {
    if (hasPermissionDelete) {
      navigation.setOptions(
        headerRightActions(
          headerMenu({
            icon: { android: 'ui-options', ios: { name: 'ellipsis', type: 'sfSymbol' } },
            items: [
              menuAction({
                destructive: true,
                icon: { android: 'ic_delete_item', ios: { name: 'trash', type: 'sfSymbol' } },
                label: I18n.get('common-delete'),
                onPress: doDeleteNews,
                testID: 'news-details-delete',
              }),
            ],
            // ToDo(news-migration): a translation of « options » for screen readers (none in the app yet)
            label: I18n.get('common-edit'),
            testID: 'news-details-options',
          }),
        ),
      );
    }
  }, [doDeleteNews, hasPermissionDelete, navigation]);

  // Loaded when the screen opens, and again if its params point to another news (a notification opened from a news…); not when the
  // session object changes (refreshed tokens)
  const loadNews = React.useEffectEvent(() => {
    hasCountedViewRef.current = false;
    init();
  });
  useEffect(() => {
    loadNews();
  }, [route.params.infoId, route.params.news]);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      const keyboardSubscription = Keyboard.addListener('keyboardDidShow', () => {
        setTimeout(() => {
          if (indexEditingComment !== undefined && indexEditingComment > -1) {
            flatListRef.current?.scrollToIndex({
              index: indexEditingComment,
              viewPosition: 1,
            });
          }
        }, 50);
      });
      return () => keyboardSubscription.remove();
    }
  }, [indexEditingComment]);

  useEffect(() => {
    if (!news) return;

    if (loadingState !== AsyncPagedLoadingState.DONE) return;

    if (news.expirationDate && today().isAfter(news.expirationDate)) return;

    if (hasCountedViewRef.current) return;
    hasCountedViewRef.current = true;

    markNewsViewed(news.id);
  }, [news, loadingState]);

  useConfirmRemove(infoComment.changed, {
    text: I18n.get(
      `news-details-${infoComment.type}-confirmation-unsaved-${infoComment.isPublication ? 'publication' : 'modification'}`,
    ),
    title: I18n.get(
      infoComment.isPublication
        ? 'news-details-confirmation-unsaved-publication'
        : 'news-details-confirmation-unsaved-modification',
    ),
  });

  return <KeyboardAvoidingView>{showPlaceholder ? <NewsPlaceholderDetails /> : renderPage()}</KeyboardAvoidingView>;
});
NewsDetailsScreen.displayName = 'NewsDetailsScreen';

export default defineScreen({
  options: () => ({ title: I18n.get('news-details-appname') }),
  screen: NewsDetailsScreen,
});
