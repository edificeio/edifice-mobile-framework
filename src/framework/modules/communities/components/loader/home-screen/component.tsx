import * as React from 'react';
import { View } from 'react-native';

import { Fade, Placeholder, PlaceholderLine } from 'rn-placeholder';

import ScrollView from '~/framework/components/scrollView';
import { SegmentedControlLoader } from '~/framework/components/segmented-control';
import PostDetailsLoader from '~/framework/modules/communities/components/announcements/post/details/loader';
import { CoursesTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/courses';
import { DiscussionsTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/discussions';
import { DocumentsTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/documents';
import { MembersTileLoader } from '~/framework/modules/communities/components/home-screen-tiles/members';
import { CommunityNavbarPlaceholder } from '~/framework/modules/communities/hooks/use-community-navbar/community-navbar';
import homeStyles from '~/framework/modules/communities/screens/home/styles';

import styles from './styles';

const HomeScreenLoader = () => (
  <ScrollView scrollEnabled={false}>
    <Placeholder Animation={Fade}>
      <CommunityNavbarPlaceholder />
      <View style={homeStyles.tiles}>
        <PlaceholderLine noMargin style={styles.title} />
        <View style={homeStyles.tilesCol}>
          <MembersTileLoader />
          <View style={homeStyles.tilesRow}>
            <View style={homeStyles.tilesCol}>
              <DocumentsTileLoader />
            </View>
            <View style={homeStyles.tilesCol}>
              <CoursesTileLoader />
              <DiscussionsTileLoader />
            </View>
          </View>
        </View>
        <View style={homeStyles.announcementHeader}>
          <PlaceholderLine noMargin style={styles.titleShort} />
          <SegmentedControlLoader isFullWidth />
        </View>
      </View>
      <PostDetailsLoader />
    </Placeholder>
  </ScrollView>
);

export default HomeScreenLoader;
