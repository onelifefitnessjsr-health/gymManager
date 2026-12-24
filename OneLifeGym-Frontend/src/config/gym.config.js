const media = "/one-life/";
const name = "One Life Gym";
const shortName = "One Life";
const mapQuery = "1+Life+Fitness+Swarn+Swaroop+Tower+Kalimati+Road+Sakchi+Jamshedpur+831001";

const gymConfig = {
  name,
  shortName,
  tagline: "The change you desire",
  locality: "Sakchi, Jamshedpur",
  city: "Jamshedpur",
  logoUrl: media + "logo.png",
  googleAnalyticsId: "",
  seo: {
    title: `${name} | Unisex Gym in Sakchi, Jamshedpur`,
    description: `Explore the gym floor at ${name} in Sakchi, Jamshedpur. Explore current memberships, meet a coach or book a free 15-minute demo.`,
    faviconUrl: media + "favicon.png",
    siteUrl: "https://onelifefitnessjsr.in",
  },
  contact: {
    phone: "+91 62049 70407",
    email: "",
    address: "1st Floor, Swarn Swaroop Tower, Howrah Bridge, Kalimati Road, Sakchi, Jamshedpur, Jharkhand 831001",
    landmark: "Opposite Bharat Petroleum",
    hours: "Open 6 days a week. Call or message to confirm today’s timings.",
    directionsUrl: "https://www.google.com/maps/search/?api=1&query=" + mapQuery,
    mapUrl: "https://maps.google.com/maps?q=" + mapQuery + "&output=embed",
  },
  memberLinks: { whatsappGroup: "", googleReview: "" },
  hero: {
    headline: ["One life.", "Build it", "strong."],
    intro: "A unisex gym in Sakchi for strength training, cardio, Zumba and yoga. Start with a free 15-minute demo.",
    photos: ["focus.jpg", "lift.jpg", "boxing.jpg"].map(file => media + file),
    film: media + "hero-wide.mp4",
    poster: media + "hero-poster.jpg",
    music: media + "embrace.mp3",
    visitFilm: media + "cta-wide.mp4",
    visitPoster: media + "cta-poster.jpg",
  },
  equipment: [
    ["Strength", "Plate-loaded machines"],
    ["Free weights", "Benches, dumbbells & plates"],
    ["Cardio", "Treadmills, bikes & cross trainers"],
    ["Conditioning", "Battle ropes & open floor"],
  ],
  facilities: ["Changing room", "Washroom", "RO drinking water", "Parking"],
  story: "One life. One body. At our Sakchi gym, first-time lifters and experienced athletes train side by side. We start with good form and a routine you can keep coming back to.",
  coaching: [
    ["Talk through your goal", "Tell a trainer what you want to work on, from your first push-up to a heavier squat."],
    ["Find your starting point", "We’ll ask about your experience, any injuries and how often you can train."],
    ["Plan your week", "Get a routine with exercises, sets and rest periods that fit your schedule."],
    ["Review your progress", "Track your lifts and check in with a trainer to adjust the plan as you improve."],
  ],
  programs: [
    ["strength", "Strength & muscle", "Use plate-loaded machines, benches and barbells for compound lifts. Follow a muscle-group split and track the weight you add each week.", "machines-wall"],
    ["fat-loss", "Fat loss", "Combine lifting with treadmill, bike and cross-trainer sessions. Work through circuits and set manageable weekly targets.", "cardio-corner"],
    ["conditioning", "Conditioning", "Alternate battle ropes and skipping with short intervals on the open floor to train your stamina, grip and core.", "gym-turf-benches"],
    ["beginners", "First-month start", "New here or coming back after a break? A coach will show you the machines, check your form and set up a simple first routine.", "floor-led"],
    ["zumba", "Zumba", "Follow a dance workout to music. Take Zumba classes on their own or add full gym access with Zumba + Gym.", "gym-hall", "zumba"],
    ["yoga", "Yoga", "Work on flexibility, balance and breathing in a guided class. Ask the front desk for the next session.", "gym-floor"],
    ["injury-rehab", "Injury rehab", "Check with your doctor first. Tell a trainer about your injury so they can guide you through low-impact movements.", "gym-hulk-wall"],
    ["group-pt", "Group coaching", "Train with a partner or share a coach in a group of three or four. Group coaching is priced monthly.", "members-training", "extras"],
    ["personal-training", "Personal training", "Work one-to-one with a coach on technique and a routine built around your goals and schedule. Book in advance.", "gym-wall-machines", "extras"],
  ].map(([id, name, text, photo, pricing]) => ({ id, name, text, photo: media + photo + ".jpg", pricing })),
  gallery: [
    ["floor-led", "Training floor"], ["gym-floor", "Plate racks and mirrors"],
    ["members-training", "Training together"], ["cardio-corner", "Cardio corner"],
    ["gym-turf-benches", "Free weights and turf"], ["machines-wall", "Machine zone"],
    ["gym-hulk-wall", "Hulk wall"], ["gym-hall", "Cardio hall"],
    ["gym-wall-machines", "The gym wall"], ["storefront", "Our signboard in Sakchi"],
    ["entrance-door", "Gym entrance"], ["physique-torso", "Strength training"],
    ["physique-hoodie", "Core training"], ["logo", name + " shield"],
  ].map(([file, caption]) => ({ src: media + file + (file === "logo" ? ".png" : ".jpg"), caption })),
  extras: [
    ["Personal training", [["1 month", 5000], ["2 months", 9200], ["3 months", 12000]]],
    ["Group coaching / month", [["2 people", 7500], ["3 people", 11000], ["4 people, per person", 3000]]],
    ["Nutrition & lockers", [["Nutrition, 1 month", 1000], ["Nutrition, 3 months", 2500], ["Locker, 1 month", 200], ["Locker, 3 months", 500]]],
  ],

};

export default gymConfig;
