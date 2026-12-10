/**
 * ALL wedding copy and facts live here: names, dates, venues, FAQ, registry links...
 * Components import from this file and never hardcode details, so when a time changes
 * you edit one line and every section, calendar link and countdown updates together.
 *
 * Everything marked TODO is a placeholder. Fill it in with your fiancée before launch.
 * Guest-list data (who is invited, RSVPs) does NOT live here; that is in Supabase.
 *
 * Guests only see the events they are invited to. Anything event-specific (an FAQ answer
 * about the Nikkah, say) gets an `eventIds` tag so it is hidden from everyone else.
 * "server-only" makes the build fail if a Client Component imports this file, which would
 * ship every event's details to every guest's browser.
 */
import "server-only";
import type { Accommodation, EventId, Family, FaqItem, RecommendationGroup, WeddingEvent, WeddingPartyMember } from "./types";

export const couple = {
  // TODO: confirm spelling and the order you want displayed everywhere.
  names: ["Hridee", "Nyimul"] as const,
  /** Shown in the footer / FAQ so guests can reach you with questions. */
  contactEmail: "hrideeandnyimul@gmail.com",
};

export const wedding = {
  city: "Atlanta, Georgia",
  /** ISO date. The RSVP form closes after this day. Change rsvpDeadlineText along with it. */
  rsvpDeadline: "2027-02-15",
  /** How the deadline reads on the site, as in "Please RSVP by ...". */
  rsvpDeadlineText: "February 15th, right after Valentine's Day.",
  unpluggedCeremony: true, // TODO: decide (guide: say whether ceremony/reception are unplugged)
};

/**
 * Colors to wear, shown on each event's card. Up to 7 per event, per family's side. A guest sees
 * the list for the tab their row is on (Nyimul's Family or Hridee's Family).
 * Paste any of these: "#F5EBE0", "F5EBE0", "rgb(245, 235, 224)".
 * To give the sides different colors for the Nikkah or Reception, give each side its own list,
 * the way the Holud does. An empty list hides the colors for that event.
 */
const nikkahColors = ["#FFE4E1", "#FBF0C4", "#D0F0C0", "#E3DAF0", "#D5E9F5"]; // misty rose, butter yellow, tea green, lilac, sky
// Reception colors are off for now (an empty list hides the swatches). To bring them back,
// uncomment this line and use `receptionColors` for both sides in `reception` below.
// const receptionColors = ["#64403e", "#413C58", "#6b4423", "#b8860b", "#f7e7ce", "#000000", "#FFFFFF"]; // chocolate plum, vintage grape, brown bark, dark goldenrod, champagne mist, black, white

export const eventColors: Record<EventId, Record<Family, string[]>> = {
  nikkah: { nyimul: nikkahColors, hridee: nikkahColors },
  holud: {
    nyimul: ["#9ACD32", "#2C5F2D", "#CC6600", "#F77FBE"], // lime green, forest green, burnt orange, pink (coolors.co/9acd32-2c5f2d-cc6600-f77fbe)
    hridee: ["#E8701A", "#2E8B57", "#FFA000", "#50C878"], // deep orange, amber, sea green, emerald (coolors.co/e8701a-ffa000-2e8b57-50c878)
  },
  reception: { nyimul: [], hridee: [] }, // no palette for now; see receptionColors above
};

/**
 * One extra line under an event's colors, for one side. Leave it "" to show nothing.
 */
export const eventColorNotes: Record<EventId, Record<Family, string>> = {
  nikkah: { nyimul: "", hridee: "" },
  holud: { nyimul: "Floral prints are encouraged.", hridee: "Floral prints are encouraged." },
  reception: { nyimul: "", hridee: "" },
};

/**
 * The line above the swatches on each event card. It has to make clear that one of these
 * colors is fine and so is a mix; nobody needs to wear all of them.
 */
export const colorsToWearLabel = "Wear any of these colors, or mix them";

/** The small heading above each event's dress code text, in the same style as the line above the swatches. */
export const dressCodeLabel = "Dress code";

/**
 * Hridee's side calls the Nikkah the Akht. A guest whose row is on the Hridee's Family tab sees
 * "Akht" wherever this file says "Nikkah" (event card, RSVP form, FAQ, travel notes, calendar),
 * and "a Nikkah" reads "an Akht". Nyimul's side sees "Nikkah". So keep writing "Nikkah" here.
 * The Google Sheet always says Nikkah.
 */
export const nikkahName: Record<Family, string> = { nyimul: "Nikkah", hridee: "Akht" };

export const events: WeddingEvent[] = [
  {
    id: "nikkah",
    name: "Nikkah",
    date: "2027-04-09",
    startTime: "10:00",
    venue: {
      name: "TPC Sugarloaf",
      address: "2595 Sugarloaf Club Dr, Duluth, GA 30097",
      website: "",
      mapsUrl: "",
      directions: "",
    },
    dressCode: "Women: a saree, salwar kameez or lehenga in soft colors, or a modest dress. Men: a panjabi or kurta, or a suit.",
    description: "", // TODO: what the ceremony is, roughly how long, seating, modest dress note if any
    guestNotes: "",
  },
  {
    id: "holud",
    name: "Gaye Holud",
    date: "2027-04-09",
    startTime: "18:00",
    venue: {
      name: "TPC Sugarloaf",
      address: "2595 Sugarloaf Club Dr, Duluth, GA 30097",
      website: "",
      mapsUrl: "",
      directions: "",
    },
    dressCode: "Bright and festive. Women: a saree, lehenga or salwar kameez. Men: a colorful panjabi or kurta.",
    description: "", // TODO: 1-2 sentences on what a Holud is, for guests who have never been to one
    guestNotes: "",
  },
  {
    id: "reception",
    name: "Reception",
    date: "2027-04-10",
    startTime: "18:00",
    venue: {
      name: "Hilton Atlanta Northeast",
      address: "5993 Peachtree Industrial Blvd, Peachtree Corners, GA 30092",
      website: "",
      mapsUrl: "",
      directions: "",
    },
    dressCode: "Formal. Women: a saree, lehenga, salwar kameez, gown or cocktail dress. Men: a suit and tie, or a sherwani.",
    description: "",
    guestNotes: "",
  },
];

/** How you met, the proposal, the in-between. Short paragraphs; photos go in _photos. */
export const story: { heading: string; body: string }[] = [
  { heading: "How we met", body: "We met in our last semesters at Georgia Tech through our mutual friends. We bonded over our shared taste in music and decided to have our first meet up at Puttshack, and followed by Jeni's (our favorite ice cream place). From there, the rest is history! We've explored many places in Atlanta together, from restaurants to music concerts to parks and coffee shops. We hope you can check out some of our favorite places too during our wedding weekend!" },
  // { heading: "The proposal", body: "Idk what to put here tbh" }, // hidden until it is written; uncomment to show it
];

export const weddingParty: WeddingPartyMember[] = [
  // TODO { name: "", role: "", bio: "", photo: "" },
];

export const accommodations: Accommodation[] = [
  {
    name: "Hilton Atlanta Northeast",
    address: "5993 Peachtree Industrial Blvd, Peachtree Corners, GA 30092",
    // Hilton's direct link: the group code and the dates are already filled in; guests can change the dates.
    bookingUrl:
      "https://www.hilton.com/en/book/reservation/rooms/?ctyhocn=ATLHPHF&arrivalDate=2027-04-09&departureDate=2027-04-11&groupCode=HNW&room1NumAdults=1&cid=OM%2CWW%2CHILTONLINK%2CEN%2CDirectLink",
    groupCode: "HNW",
    // TODO: cutoffDate and nightlyRate once the hotel confirms them.
    // Each line below is only shown to guests invited to one of its events.
    eventNotes: [
      { eventIds: ["reception"], text: "The reception will be hosted at this hotel." },
      { eventIds: ["nikkah", "holud"], text: "TPC Sugarloaf is a short drive or Uber away." },
    ],
  },
  // Cheaper hotels nearby (`alternative: true`): short rows under the Hilton's card, with a Map link,
  // so it stays clear which hotel is yours. `minutes` is the drive from the Hilton.
  { name: "Hampton Inn Peachtree Corners/Norcross", address: "440 Technology Pkwy NW, Peachtree Corners, GA 30092", minutes: 2, alternative: true },
  { name: "Holiday Inn Express Peachtree Corners-Norcross", address: "7035 Jimmy Carter Blvd, Norcross, GA 30092", minutes: 5, alternative: true },
];

/** The line under the "Other hotels nearby" heading. */
export const otherHotelsNote = "A short drive from the Hilton and usually a bit cheaper.";

export const transport = {
  // TODO airport (ATL), rideshare notes, parking at each venue, shuttle between hotel and venue (if any) with times
  airport: "Hartsfield-Jackson Atlanta International (ATL)",
  parking: "",
  shuttle: "",
  rideshare: "",
};

/**
 * "Our Favorite Food/Things To Do in Atlanta": your favorite places, mainly for out-of-town guests.
 * Groups (Activities, Food, Cafes) each list their places nearest the hotel first, sorted by `minutes`:
 * the drive from the hotel without traffic, rounded to 5 (from routing checks in Nov 2026).
 * For a chain ("Several locations"), `minutes` is to the location nearest the hotel.
 * Every row opens the place in Google Maps as a search for its name and address, so there are
 * no map links to collect; `url` overrides that if you ever want one. `what` is a few words
 * under the name, `area` the town or neighborhood as a guest would say it. Add a place anywhere
 * in its group and the site sorts it in. The section stays hidden until a group has a place.
 */
/** The line under the section title. Keep it short; the lists follow right after. */
export const recommendationsIntro =
  "Here are some of our favorite places to spend time together in Atlanta. Each spot is very special to us, and is significant in our relationship's history! Estimated travel times from the hotel do not account for traffic.";

export const recommendations: RecommendationGroup[] = [
  {
    title: "Activities",
    places: [
      { name: "The Georgia Aquarium", area: "Downtown", minutes: 25, address: "225 Baker St NW, Atlanta, GA 30313" },
      { name: "Puttshack", what: "Mini golf", area: "Several locations", minutes: 10 },
      { name: "The Escape Game Atlanta", what: "Escape rooms", area: "Several locations", minutes: 20 },
      { name: "Piedmont Park", what: "The park in our photos", area: "Midtown", minutes: 25, address: "1320 Monroe Dr NE, Atlanta, GA 30306" },
      { name: "Incha", what: "Figurine painting", area: "Duluth", minutes: 15, address: "3500 Gwinnett Place Dr Ste 6, Duluth, GA 30096" },
    ],
  },
  {
    title: "Food",
    places: [
      { name: "Pokeworks", what: "Our favorite poke", area: "Peachtree Corners", minutes: 10, address: "5160 Town Center Blvd Ste 520, Peachtree Corners, GA 30092" },
      { name: "LanZhou Ramen", what: "Hand-pulled noodles", area: "Buford Highway", minutes: 10, address: "5231 Buford Hwy NE, Doraville, GA 30340" },
      { name: "Cafe Maiko", what: "Dessert", area: "Buford Highway", minutes: 10, address: "5306 Buford Hwy NE Ste B, Doraville, GA 30340" },
      { name: "Dhaka Guys", what: "Bengali snacks and street food", area: "Buford Highway", minutes: 10, address: "5382 Buford Hwy NE Ste C, Doraville, GA 30340", halal: true },
      { name: "Pad Thai", what: "Our favorite Thai", area: "Duluth", minutes: 15, address: "2180 Pleasant Hill Rd B3, Duluth, GA 30096" },
      { name: "Big Sister's Kitchen", what: "Our favorite Korean", area: "Duluth", minutes: 15, address: "3095 Peachtree Industrial Blvd Ste 100, Duluth, GA 30097" },
      { name: "Jeni's Splendid Ice Creams", what: "Ice cream", area: "Several locations", minutes: 15 },
      { name: "Cow Wow", what: "Our favorite Korean BBQ", area: "Suwanee", minutes: 25, address: "2850 Lawrenceville-Suwanee Rd Ste F, Suwanee, GA 30024" },
      { name: "Botiwalla by Chai Pani", what: "Our favorite Indian", area: "Ponce City Market", minutes: 30, address: "675 Ponce De Leon Ave NE, Atlanta, GA 30308" },
      { name: "Agavero", what: "Our favorite Mexican", area: "West Midtown", minutes: 30, address: "1133 Huff Rd NW Ste C, Atlanta, GA 30318" },
      // Halal places. `halal: true` puts "Halal options served here" (halalLabel) next to the name.
      // Minutes from routing checks on 27 Nov and 1 Dec 2026, same method as above.
      { name: "Shahi Grill", what: "Inside Shahi Bazaar", area: "Lawrenceville", minutes: 25, address: "851 Oak Rd SW, Lawrenceville, GA 30044", halal: true },
      { name: "Al Amin", what: "Bangladeshi", area: "Buford Highway", minutes: 10, address: "5466 Buford Hwy NE, Doraville, GA 30340", halal: true },
      { name: "Asma's Cuisine", what: "Indian and Pakistani", area: "Duluth", minutes: 15, address: "3099 Breckinridge Blvd Ste 114B, Duluth, GA 30096", halal: true },
      { name: "Zouq", what: "Pakistani and Indian", area: "Duluth", minutes: 15, address: "1500 Pleasant Hill Rd Ste 102, Duluth, GA 30096", halal: true },
      { name: "Masala Indian Cuisine", area: "Decatur", minutes: 20, address: "1713 Church St, Decatur, GA 30033", halal: true },
      { name: "Zyka", what: "Hyderabadi Indian", area: "Decatur", minutes: 20, address: "1677 Scott Blvd, Decatur, GA 30033", halal: true },
      { name: "Safi's Kitchen", what: "Afghan", area: "Norcross", minutes: 10, address: "4650 Jimmy Carter Blvd Ste 133A, Norcross, GA 30093", halal: true },
      // Alpharetta (3630 Old Milton Pkwy, 20 min) and Johns Creek (3651-D Peachtree Pkwy, Suwanee, 15 min).
      { name: "Kimchi Red", what: "Korean fried chicken", area: "Several locations", minutes: 15, halal: true },
    ],
  },
  {
    title: "Cafes",
    places: [
      { name: "Paris Baguette", what: "Bakery", area: "Several locations", minutes: 10 },
      { name: "Qamaria Yemeni Coffee Co.", area: "Duluth", minutes: 15, address: "2645 N Berkeley Lake Rd NW Ste 221, Duluth, GA 30096" },
      { name: "Kafeiin", area: "Duluth", minutes: 15, address: "3865 Venture Dr A, Duluth, GA 30096" },
      { name: "Cafe Flat", area: "Duluth", minutes: 15, address: "2227 Duluth Hwy #109, Duluth, GA 30097" },
      { name: "Summit Coffee", area: "Brookhaven", minutes: 15, address: "4001 Peachtree Rd NE, Atlanta, GA 30319" },
      { name: "Refuge Coffee Co.", area: "Midtown", minutes: 25, address: "1280 Peachtree St NE Ste 100-A, Atlanta, GA 30309" },
      { name: "The Chai Box Cafe", area: "West Midtown", minutes: 25, address: "1963 Howell Mill Rd NW, Atlanta, GA 30318" },
      { name: "Raani Coffee Roasters", area: "East Atlanta", minutes: 30, address: "720 Moreland Ave SE Ste B, Atlanta, GA 30316" },
    ],
  },
];

/**
 * Optional, for a real map: in the Google Maps app, save all the places above to one list
 * (Saved > New list), then Share > Copy link and paste it here. A "See them all on a map"
 * button then appears above the lists. Empty means no button.
 */
export const recommendationsMapUrl = "";

/** Shown next to a place's name when it has `halal: true`. */
export const halalLabel = "Halal options served here";

/**
 * Gifts. `giftNote` is shown to everyone in the Gifts section (right after Questions). `registry`
 * is optional: add links and they appear under the note as buttons; leave it empty for cash gifts
 * only. Never put a home address here.
 */
export const giftNote = "We ask that you please do not bring boxed gifts.";
export const registry: { name: string; url: string; note?: string }[] = [
  // { name: "", url: "" }
];

export const faq: FaqItem[] = [
  // Suggested questions. TODO: write the answers.
  // An answer that talks about one event belongs on a question tagged with that event's id;
  // otherwise every guest reads about an event they may not be invited to.
  { question: "What should I wear to each event?", answer: "Please wear your best outfits - both south asian and western formals are welcome! Scroll up and view each event - there is a dress code and recommended color scheme for each one." },
  {
    question: "I am unfamiliar with South Asian or Bengali attire. Where can I learn more, or acquire rentals?",
    // Lines 2 and 3 (shops near the hotel, rentals) are from Nov 2026 research; prices were the sites' listed rental prices then.
    answer:
      "We would love for you to wear our culture's clothing! If you don't have any outfits, we recommend either finding a local south asian boutique or visiting websites like lashkaraa.com.\nNear the hotel: Global Mall in Norcross (5675 Jimmy Carter Blvd) has many South Asian boutiques under one roof, and Junaid Jamshed (6050 Singleton Rd, Norcross) carries Pakistani brands for men and women.\nTo rent instead of buy: allborrow.com and marigold.rent ship outfits across the US, mostly $80 to $250.",
  },
  {
    question: "I've never been to a Nikkah. What should I expect?",
    answer: "The Nikkah (also known as Akht in Bengali) is the Islamic marriage ceremony conducted by an imam. It is a short ceremony that typically lasts around 25 minutes, ending with the bride and groom's first meeting as newly weds!",
    // Hridee's side already calls it the Akht, so their answer skips the "also known as".
    hrideeAnswer: "The Akht is the Islamic marriage ceremony conducted by an imam. It is a short ceremony that typically lasts around 25 minutes, ending with the bride and groom's first meeting as newly weds!",
    eventIds: ["nikkah"],
  },
  {
    question: "I've never been to a Gaye Holud. What should I expect?",
    answer: "Think of it as a Bengali wedding celebration before the actual wedding! It's a colorful, music-filled party where everyone dresses up, dances, eats, and celebrates the bride or groom. One of the traditions is applying turmeric paste to the bride or groom as a symbol of good luck, beauty, and blessings for their upcoming marriage.",
    eventIds: ["holud"],
  },
  { question: "How many people can I bring? Can I bring a plus-one?", answer: "When you complete the RSVP form, you will be shown exactly how many seats per event are saved for you, your family, or any plus-ones. Please read this carefully, and let us know if something looks wrong. You can contact us at " + couple.contactEmail },
  { question: "Are children invited?", answer: "Your head count on the RSVP form will reflect whether your children or plus one(s) are invited or not. If your little ones are invited, we please ask you to please keep an eye on them at all times!" },
  { question: "Is there parking?", answer: "There is free, on-site parking." },
  { question: "Will there be alcohol?", answer: "No, alcohol will not be served." },
  { question: "Is the ceremony unplugged? Can I take photos?", answer: "We only ask that you refrain from recording the actual Nikkah ceremony.", eventIds: ["nikkah"] },
  {
    question: "When is the RSVP deadline, and how do I change my RSVP?",
    answer: `${wedding.rsvpDeadlineText} To change your RSVP, come back to this site by then, sign in, and send it again.`,
  },
  { question: "Who do I contact with questions?", answer: "Whoever invited you! Or email us at "+ couple.contactEmail },
];
