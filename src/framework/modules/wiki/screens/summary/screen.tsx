import * as React from 'react';
import { View } from 'react-native';

import type { NativeStackNavigationOptions, NativeStackScreenProps } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { ThunkDispatch } from 'redux-thunk';
import { Placeholder, PlaceholderLine } from 'rn-placeholder';

import { I18n } from '~/app/i18n';
import { getStore, IGlobalState } from '~/app/store';
import { getScaleImageSize, getScaleWidth, UI_SIZES } from '~/framework/components/constants';
import { EmptyContentScreen, EmptyScreen } from '~/framework/components/empty-screens';
import FlatList from '~/framework/components/list/flat-list';
import { PageView } from '~/framework/components/page';
import { HeadingMText } from '~/framework/components/text';
import { ContentLoader, ContentLoaderProps } from '~/framework/hooks/loader';
import { toURISource } from '~/framework/modules/media';
import { PageList } from '~/framework/modules/wiki/components/page-list';
import { PageListProps } from '~/framework/modules/wiki/components/page-list/types';
import ResourceHeader from '~/framework/modules/wiki/components/resource-header';
import ResourceHeaderLoader from '~/framework/modules/wiki/components/resource-header-loader';
import { Wiki } from '~/framework/modules/wiki/model';
import { WikiNavigationParams, wikiRouteNames } from '~/framework/modules/wiki/navigation';
import service from '~/framework/modules/wiki/service';
import { actions, selectors, WikiAction } from '~/framework/modules/wiki/store';
import { navBarOptions } from '~/framework/navigation/navBar';
import { sessionImageSource } from '~/framework/util/transport';

import styles from './styles';
import type { WikiSummaryScreen } from './types';

const TITLE_PLACEHOLDER_HEIGHT = getScaleWidth(30);
const LINE_PLACEHOLDER_HEIGHT = getScaleWidth(48);

export const computeNavBar = ({
  navigation,
  route,
}: NativeStackScreenProps<WikiNavigationParams, typeof wikiRouteNames.summary>): NativeStackNavigationOptions => {
  const wikiData = selectors.wiki(route.params.resourceId)(getStore().getState());
  return {
    ...navBarOptions({
      backButtonTestID: 'wiki-back-button',
      navigation,
      route,
      title: wikiData?.name ?? '',
      titleTestID: 'wiki-title',
    }),
    headerShadowVisible: false,
  };
};

export function WikiSummaryScreenLoaded({
  activitySurface,
  navigation,
  refreshControl,
  wiki,
}: Pick<WikiSummaryScreen.AllProps, 'navigation'> &
  Pick<WikiSummaryScreen.NavParams, 'activitySurface'> & {
    wiki: Wiki;
    refreshControl: Parameters<ContentLoaderProps['renderContent']>[0];
  }) {
  const imageSourceProps = React.useMemo(() => {
    return wiki.thumbnail ? sessionImageSource(toURISource(wiki.thumbnail)) : undefined;
  }, [wiki.thumbnail]);

  return (
    <PageList
      refreshControl={refreshControl}
      wikiData={wiki}
      ListComponent={FlatList}
      ListHeaderComponent={
        <>
          <ResourceHeader canAddDescription={true} image={imageSourceProps} description={wiki.description} />
          {wiki.pages.length > 0 && (
            <HeadingMText style={styles.pageListTitle} testID="page-list-title">
              {I18n.get('wiki-pagelist-title')}
            </HeadingMText>
          )}
        </>
      }
      ListEmptyComponent={
        <EmptyScreen
          svgImage="empty-wiki-summary"
          title={I18n.get('wiki-empty-summary-title')}
          text={I18n.get('wiki-empty-summary-text')}
          customStyle={styles.emptyPage}
          imageHeight={getScaleImageSize(UI_SIZES.elements.image.small)}
        />
      }
      onPressItem={React.useCallback<NonNullable<PageListProps['onPressItem']>>(
        pageId =>
          navigation.navigate({ name: wikiRouteNames.reader, params: { activitySurface, pageId, resourceId: wiki.assetId } }),
        [activitySurface, navigation, wiki.assetId],
      )} /* Create page button for next version
  ListFooterComponent={
    <TertiaryButton style={styles.newPageButton} iconLeft="ui-plus" text={I18n.get('wiki-pagelist-newpage')} />
  }
    */
    />
  );
}

export default function WikiSummaryScreen({
  navigation,
  route: {
    params: { activitySurface, resourceId },
  },
}: Readonly<WikiSummaryScreen.AllProps>) {
  const wikiData = useSelector(selectors.wiki(resourceId));
  const dispatch = useDispatch<ThunkDispatch<IGlobalState, any, WikiAction>>();
  const loadContent: ContentLoaderProps['loadContent'] = React.useCallback(async () => {
    const data = await service.wiki.get({ id: resourceId });
    dispatch(actions.loadWiki(data));
    navigation.setOptions({ title: data.name });
  }, [dispatch, navigation, resourceId]);

  const renderLoading: ContentLoaderProps['renderLoading'] = React.useCallback(
    () => (
      <>
        <ResourceHeaderLoader />
        <View style={styles.listContainerPlaceholder}>
          <Placeholder>
            <PlaceholderLine
              noMargin
              height={TITLE_PLACEHOLDER_HEIGHT}
              style={styles.titlePlaceholder}
              testID="page-list-title-loader"
            />
            <View style={styles.listContentPlaceholder} testID="page-list-content-loader">
              <PlaceholderLine noMargin height={LINE_PLACEHOLDER_HEIGHT} style={styles.linePlaceholder} />
              <PlaceholderLine noMargin height={LINE_PLACEHOLDER_HEIGHT} style={styles.linePlaceholder} />
            </View>
          </Placeholder>
        </View>
      </>
    ),
    [],
  );

  const renderContent: ContentLoaderProps['renderContent'] = React.useCallback(
    refreshControl => {
      return wikiData ? (
        <WikiSummaryScreenLoaded
          activitySurface={activitySurface}
          navigation={navigation}
          wiki={wikiData}
          refreshControl={refreshControl}
        />
      ) : (
        <EmptyContentScreen />
      );
    },
    [activitySurface, navigation, wikiData],
  );

  return (
    <PageView style={styles.page}>
      <ContentLoader loadContent={loadContent} renderContent={renderContent} renderLoading={renderLoading} />
    </PageView>
  );
}
