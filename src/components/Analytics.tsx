import Script from 'next/script';

const GA4 = process.env.NEXT_PUBLIC_GA4_ID || '';
const FB = process.env.NEXT_PUBLIC_FB_PIXEL_ID || '';
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID || '';

// Each tool loads only if its ID is set in the environment.
export default function Analytics() {
  if (process.env.NODE_ENV !== 'production') return null; // no tracking on localhost / dev
  return (
    <>
      {GA4 && (<>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4}');`}</Script>
      </>)}
      {FB && (
        <Script id="fb-pixel" strategy="lazyOnload">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${FB}');fbq('track','PageView');`}</Script>
      )}
      {CLARITY && (
        <Script id="ms-clarity-init" strategy="lazyOnload">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}</Script>
      )}
    </>
  );
}
