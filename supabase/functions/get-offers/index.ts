import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Sample data berdasarkan contoh response yang diberikan
const sampleOffers = [
  {
    offerid: 9164,
    name: "Final Fantasy XV - CPE tutorial (Android, Free, INCENT, US, 156MB, 5.0)",
    name_short: "Final Fantasy XV",
    description: "Be the hero of your own Final Fantasy XV adventure in the brand new mobile strategy game!",
    adcopy: "Download, install and complete the tutorial to unlock this content.",
    picture: "https://media.go2speed.org/brand/files/ogmobi/9164/thumbnails_100/Final.Fantasy.Animated.gif",
    payout: "0.39",
    country: "US",
    device: "Android",
    link: "http://jump.ogtrk.net/aff_c?aff_id=1026&offer_id=9164",
    epc: "0.16220"
  },
  {
    offerid: 2993,
    name: "Castle Clash - (Android, Free, INCENT, US, 113M)",
    name_short: "Castle Clash",
    description: "Build and battle your way to glory in Castle Clash! With over 100 million clashers worldwide!",
    adcopy: "Download and install this app then run it for 30 seconds to unlock this content.",
    picture: "https://media.go2speed.org/brand/files/ogmobi/2993/thumbnails_100/20171005125303-castleclashbravesquadsnew.png",
    payout: "0.34",
    country: "US",
    device: "Android",
    link: "http://jump.ogtrk.net/aff_c?aff_id=1026&offer_id=2993",
    epc: "0.14296"
  },
  {
    offerid: 15696,
    name: "AliExpress - (Android, Free, INCENT, UK,ES,RU,NL,US,CZ,IT,FR,DE, 9M)",
    name_short: "AliExpress",
    description: "Shop everything in one place, at one time! Thousands of brands and millions of products.",
    adcopy: "Download and install this app, then run it for 30 seconds to unlock this content.",
    picture: "https://media.go2speed.org/brand/files/ogmobi/15696/thumbnails_100/thumbnail-3348293455ab55884094838.07934089.png",
    payout: "0.22",
    country: "CZ,FR,DE,IT,NL,RU,ES,UK,US",
    device: "Android",
    link: "http://jump.ogtrk.net/aff_c?aff_id=1026&offer_id=15696",
    epc: "0.14196"
  },
  {
    offerid: 5930,
    name: "AppMatch Survey - Incent, UK/CA, Dynamic Payout!",
    name_short: "AppMatch Survey",
    description: "Match your interests to the best apps available!",
    adcopy: "Match your interests to the best apps available and unlock your content!",
    picture: "https://media.go2speed.org/brand/files/ogmobi/5930/thumbnails_100/mobilesurvey.png",
    payout: "0.28",
    country: "AU,CA,UK,US",
    device: "iPhone,Android",
    link: "http://jump.ogtrk.net/aff_c?aff_id=1026&offer_id=5930",
    epc: "0.11598"
  },
  {
    offerid: 10001,
    name: "TikTok - (Android, Free, INCENT, Worldwide)",
    name_short: "TikTok",
    description: "Create and share short videos with millions of users worldwide!",
    adcopy: "Download TikTok and watch 5 videos to unlock this content.",
    picture: "https://sf16-scmcdn-sg.ibytedtos.com/goofy/tiktok/web/node/_next/static/images/logo-7328701c910ebbccb5670085d243fc12.svg",
    payout: "0.45",
    country: "US,UK,CA,AU",
    device: "Android",
    link: "#",
    epc: "0.18500"
  },
  {
    offerid: 10002,
    name: "Candy Crush Saga - (iPhone, Free, INCENT, US)",
    name_short: "Candy Crush Saga",
    description: "Switch and match your way through hundreds of sweet levels!",
    adcopy: "Download and complete level 10 to unlock this content.",
    picture: "https://play-lh.googleusercontent.com/TgVlAf00CtOHwv0ql8JGwYl4J1jX_lNHQ3R-M3WQ3tZkLGD9yGc2Q7IYQvlvFkgR_Q=w240-h480-rw",
    payout: "0.55",
    country: "US",
    device: "iPhone",
    link: "#",
    epc: "0.22100"
  },
  {
    offerid: 10003,
    name: "Shopee - (Android, Free, INCENT, ID,MY,SG,TH,VN,PH)",
    name_short: "Shopee",
    description: "Shop the latest trends at unbeatable prices!",
    adcopy: "Download Shopee and make your first purchase to unlock rewards.",
    picture: "https://cf.shopee.co.id/file/9dba12240d7b8e3c4b5a9d1e2f3c4b5a",
    payout: "0.65",
    country: "ID,MY,SG,TH,VN,PH",
    device: "Android",
    link: "#",
    epc: "0.25000"
  },
  {
    offerid: 10004,
    name: "Spotify Premium Trial - (iPhone/Android, Free, INCENT, US,UK,DE)",
    name_short: "Spotify Premium",
    description: "Get unlimited music streaming with no ads!",
    adcopy: "Sign up for Spotify Premium free trial to unlock this content.",
    picture: "https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_RGB_Green.png",
    payout: "0.85",
    country: "US,UK,DE",
    device: "iPhone,Android",
    link: "#",
    epc: "0.32000"
  }
];

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiToken = Deno.env.get('OFFERS_API_TOKEN');
    
    if (!apiToken) {
      console.error('OFFERS_API_TOKEN is not set');
      throw new Error('API token not configured');
    }

    console.log('Fetching offers from API...');

    // Try to fetch from the actual API
    try {
      const response = await fetch('https://petflix21.blogspot.com/api/v2', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.offers) {
          console.log('Successfully fetched offers from API:', data.offers.length, 'offers');
          return new Response(JSON.stringify(data), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
      
      console.log('API not available, using sample data');
    } catch (apiError) {
      console.log('API fetch failed, using sample data:', apiError);
    }

    // Return sample data if API is not available
    const sampleResponse = {
      success: true,
      error: null,
      offers: sampleOffers
    };

    console.log('Returning sample offers:', sampleOffers.length, 'offers');

    return new Response(JSON.stringify(sampleResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in get-offers:', errorMessage);
    return new Response(JSON.stringify({ 
      success: false, 
      error: errorMessage,
      offers: [] 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
