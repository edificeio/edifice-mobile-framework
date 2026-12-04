import React from 'react';
import { View } from 'react-native';

import { NavigationProp, useNavigation } from '@react-navigation/native';
import Pdf from 'react-native-pdf';

import { I18n } from '~/app/i18n';
import PrimaryButton from '~/framework/components/buttons/primary';
import LoaderItem from '~/framework/components/carousel-multimedia/loader-item/component';
import { PdfContext } from '~/framework/components/carousel-multimedia/screen';
import { showPrivacyAlert } from '~/framework/components/carousel-multimedia/util';
import { SmallText } from '~/framework/components/text';
import { IModalsNavigationParams } from '~/framework/navigation/modals';

import styles from './styles';
import { PdfItemProps } from './types';

const MIN_PDF_SCALE = 1;
const MAX_PDF_SCALE = 5;
const PDF_SLOW_LOAD_DELAY = 15000;
const ZOOM_LOCK_SUPPRESS_DELAY = 600;

const PdfItem = ({
  hideNavBar,
  isNavBarVisible,
  isShown,
  media,
  setIsCarouselSwipeEnabled,
  setIsPdfError,
  source,
  toggleNavBar,
}: PdfItemProps) => {
  const [resetComponent, setResetComponent] = React.useState(0);
  const scaleRef = React.useRef<number>(MIN_PDF_SCALE);
  const pdfContextValue = React.useContext(PdfContext);
  const [isPdfLoaded, setIsPdfLoaded] = React.useState(false);
  const [isLoadSlow, setIsLoadSlow] = React.useState(false);
  const navigation = useNavigation<NavigationProp<IModalsNavigationParams>>();
  const isPdfLoadedRef = React.useRef(false);
  // Suppress carousel locking for ZOOM_LOCK_SUPPRESS_DELAY after any layout change (initial mount or
  // orientation change) so the PDF re-fit zoomTo() animation can settle without
  // accidentally locking the carousel via onScaleChanged values above MIN_PDF_SCALE.
  const suppressZoomLockRef = React.useRef(true);

  const suppressZoomLockTimerRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  // onLayout is dispatched in the same native batch as the scaleChanged events caused by the
  // re-fit, so the suppression is active before they reach onZoom.
  const onPdfLayout = React.useCallback(() => {
    suppressZoomLockRef.current = true;
    clearTimeout(suppressZoomLockTimerRef.current);
    suppressZoomLockTimerRef.current = setTimeout(() => {
      suppressZoomLockRef.current = false;
    }, ZOOM_LOCK_SUPPRESS_DELAY);
  }, []);

  React.useEffect(() => () => clearTimeout(suppressZoomLockTimerRef.current), []);

  const onPdfError = React.useCallback(() => {
    setIsPdfError(true);
  }, [setIsPdfError]);

  const onPdfLoadComplete = React.useCallback(() => {
    isPdfLoadedRef.current = true;
    setIsPdfLoaded(true);
  }, []);

  const onZoom = React.useCallback(
    (scale: number) => {
      scale > MIN_PDF_SCALE && isNavBarVisible && hideNavBar();
      scaleRef.current = scale;
      // Ignore zoom events while the PDF re-fit animation is settling (initial load or
      if (!isPdfLoadedRef.current || suppressZoomLockRef.current) return;
      // lock swipe if zoomed
      // use isShown is necessary to get rid of the component duplication effect created by react-native-reanimated-carousel
      if (isShown && scaleRef.current > MIN_PDF_SCALE && pdfContextValue.disableCarouselSwipe === undefined) {
        setIsCarouselSwipeEnabled(false);
        // unlock pdf swipe & reset zoom in context callback
        pdfContextValue.disableCarouselSwipe = () => {
          setResetComponent(prev => prev + 1);
          setIsCarouselSwipeEnabled(true);
        };
      } else if (isShown && scaleRef.current <= MIN_PDF_SCALE) {
        // unlock swipe if dezoomed
        setIsCarouselSwipeEnabled(true);
        pdfContextValue.disableCarouselSwipe = undefined;
      }
    },
    [hideNavBar, isNavBarVisible, isShown, pdfContextValue, setIsCarouselSwipeEnabled],
  );

  // If loading takes too long, offer the download alternative while the PDF keeps loading
  React.useEffect(() => {
    if (!isShown || isPdfLoaded || isLoadSlow) return undefined;
    const timeoutId = setTimeout(() => setIsLoadSlow(true), PDF_SLOW_LOAD_DELAY);
    return () => clearTimeout(timeoutId);
  }, [isShown, isPdfLoaded, isLoadSlow]);

  const onDownload = React.useCallback(
    () => showPrivacyAlert(() => navigation.navigate('media/download', { media })),
    [media, navigation],
  );

  return (
    <View style={styles.flex1} onLayout={onPdfLayout}>
      <Pdf
        key={resetComponent}
        minScale={MIN_PDF_SCALE}
        maxScale={MAX_PDF_SCALE}
        onError={onPdfError}
        onLoadComplete={onPdfLoadComplete}
        onPageSingleTap={toggleNavBar}
        onScaleChanged={onZoom}
        scale={MIN_PDF_SCALE}
        source={source}
        style={styles.flex1}
        trustAllCerts={false}
        enableDoubleTapZoom
      />
      {!isPdfLoaded && (
        <LoaderItem>
          {isLoadSlow ? (
            <>
              <SmallText style={styles.slowLoadText}>{I18n.get('carousel-pdf-slowload')}</SmallText>
              <PrimaryButton
                iconLeft="ui-download"
                text={I18n.get('carousel-filepreview-download')}
                action={onDownload}
                style={styles.downloadButton}
              />
            </>
          ) : null}
        </LoaderItem>
      )}
    </View>
  );
};

export default React.memo(PdfItem);
