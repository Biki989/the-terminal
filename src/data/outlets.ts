import floorplan from "./floorplan.json";

export type CuisineCategory =
  | "Burgers & Grill"
  | "Pizza & Italian"
  | "Café & Roastery"
  | "Indian & Regional"
  | "Pan-Asian & Momos"
  | "Desserts & Bakery"
  | "Mexican & Wraps"
  | "Tea & Chai";

export interface MenuPreviewItem {
  name: string;
  note: string;
  dietary: "Veg" | "Non-Veg" | "Vegan-Friendly";
  priceConcept: string;
}

export interface Outlet {
  id: string;
  unitId: string;
  objectName: string;
  slug: string;
  name: string;
  cuisine: CuisineCategory;
  tags: string[];
  description: string;
  editorialStory: string;
  floor: string;
  zone: string;
  openingHoursConcept: string;
  signatureDishes: string[];
  menuPreview: MenuPreviewItem[];
  dietaryNotes: string[];
  heroImage: string;
  thumbnail: string;
  featured: boolean;
  isIndependentConcept: boolean;
  isIllustrative: true;
  position: [number, number, number];
  nodeId: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

interface RawSeed {
  name: string;
  slug: string;
  cuisine: CuisineCategory;
  tags: string[];
  description: string;
  editorialStory: string;
  signatureDishes: string[];
  dietaryNotes: string[];
  featured?: boolean;
  independent?: boolean;
  hours?: string;
}

const SEEDS: RawSeed[] = [
  {
    name: "Subway",
    slug: "subway",
    cuisine: "Mexican & Wraps",
    tags: ["sandwiches", "fresh", "quick-service", "24x7"],
    description: "Custom oven-baked submarine sandwiches, crisp garden salads, and warm morning melts tailored for round-the-clock travellers.",
    editorialStory: "Positioned along the West Arcade entrance path for swift grab-and-go departures and late-night stops.",
    signatureDishes: ["Roasted Chicken Teriyaki Sub", "Paneer Tikka Crunch Melt", "Veggie Delite Harvest Wrap"],
    dietaryNotes: ["Vegetarian options", "Customisable fresh fillings"],
    featured: true,
    hours: "24×7 Concept Service",
  },
  {
    name: "KFC",
    slug: "kfc",
    cuisine: "Burgers & Grill",
    tags: ["chicken", "crispy", "burgers", "24x7"],
    description: "Signature hand-breaded spiced chicken buckets, crisp zinger burgers, and late-night sharing platters.",
    editorialStory: "An anchor quick-service kitchen tucked near the West Arcade concourse for lively group dining.",
    signatureDishes: ["Hot & Crispy Sharing Bucket", "Classic Zinger Burger", "Smoky Red Rice Bowl"],
    dietaryNotes: ["Contains poultry", "Vegetarian rice bowl options"],
    featured: true,
  },
  {
    name: "Domino's",
    slug: "dominos",
    cuisine: "Pizza & Italian",
    tags: ["pizza", "garlic-bread", "late-night", "24x7"],
    description: "Hand-tossed hearth pizzas, garlic breadsticks, and bubbling cheese crusts served hot from stone deck ovens.",
    editorialStory: "Designed with an open dough-stretching counter glowing warmly beside the West Promenade.",
    signatureDishes: ["Peppy Paneer Pan Pizza", "Margherita Heritage Crust", "Stuffed Garlic Bread"],
    dietaryNotes: ["Vegetarian pizzas", "Jain-friendly base selections available on request"],
    featured: true,
    hours: "24×7 Concept Service",
  },
  {
    name: "Pizza Hut",
    slug: "pizza-hut",
    cuisine: "Pizza & Italian",
    tags: ["pizza", "pasta", "family", "dining"],
    description: "Deep-pan golden pizzas, baked pastas, and generous platter meals suited for unhurried table gatherings.",
    editorialStory: "Anchored near the central courtyard dining commons for multi-course family meals.",
    signatureDishes: ["Veggie Supreme Pan Pizza", "Tandoori Paneer Melts", "Baked Arrabbiata Penne"],
    dietaryNotes: ["Vegetarian & Non-Vegetarian menus"],
  },
  {
    name: "McDonald's",
    slug: "mcdonalds",
    cuisine: "Burgers & Grill",
    tags: ["burgers", "fries", "breakfast", "24x7"],
    description: "All-day toasted burgers, golden fries, breakfast muffins, and McCafé espresso pours under the station canopy.",
    editorialStory: "Operating conceptually 24×7 near the Pavilion cross-walk for dawn commuters and midnight cravings.",
    signatureDishes: ["McSpicy Paneer Burger", "Crispy McVeggie Meal", "Salted Caramel Cold Coffee"],
    dietaryNotes: ["Separate vegetarian prep zones"],
    featured: true,
    hours: "24×7 Concept Service",
  },
  {
    name: "Burger King",
    slug: "burger-king",
    cuisine: "Burgers & Grill",
    tags: ["burgers", "flame-grilled", "shakes"],
    description: "Flame-grilled Whopper stacks, thick-cut crispy fries, and rich malt shakes served fresh off the broiler.",
    editorialStory: "Clean timber-and-brass frontage overlooking the West Arcade walkway.",
    signatureDishes: ["Crispy Veg Whopper", "Fiery Chicken Stack", "Belgian Chocolate Thick Shake"],
    dietaryNotes: ["Vegetarian patties", "Plant-forward options"],
  },
  {
    name: "Starbucks",
    slug: "starbucks",
    cuisine: "Café & Roastery",
    tags: ["coffee", "espresso", "pastry", "24x7", "wifi"],
    description: "Single-origin espresso drinks, cold brews, seasonal Frappuccinos, and artisanal café loaves in a warm heritage setting.",
    editorialStory: "Occupying a bright front-corner kiosk facing the entrance veranda, bathed in daylight through tall mullions.",
    signatureDishes: ["Java Chip Frappuccino", "Smoked Cortado", "Chilli Cheese Sourdough Toastie"],
    dietaryNotes: ["Plant milk alternatives", "Vegetarian bakery selection"],
    featured: true,
    hours: "24×7 Concept Service",
  },
  {
    name: "Costa Coffee",
    slug: "costa-coffee",
    cuisine: "Café & Roastery",
    tags: ["coffee", "latte", "bakery"],
    description: "Slow-roasted Mocha Italia espresso blends paired with warm croissants, muffins, and pressed paninis.",
    editorialStory: "Curated as a relaxed reading and meeting corner along the Pavilion bridge.",
    signatureDishes: ["Flat White Signature", "Iced Caramel Corto", "Spinach & Ricotta Croissant"],
    dietaryNotes: ["Oat & soy milk options"],
  },
  {
    name: "Taco Bell",
    slug: "taco-bell",
    cuisine: "Mexican & Wraps",
    tags: ["tacos", "burritos", "quesadillas", "late-night"],
    description: "Crunchy spiced tacos, grilled stuffed burritos, nacho platters, and molten cheese quesadillas.",
    editorialStory: "High-energy counter service energizing the South West culinary strip.",
    signatureDishes: ["Naked Chicken Taco", "7-Layer Veggie Burrito", "Loaded Fiesta Nachos"],
    dietaryNotes: ["Black bean vegetarian options"],
  },
  {
    name: "Popeyes",
    slug: "popeyes",
    cuisine: "Burgers & Grill",
    tags: ["chicken", "cajun", "sandwich"],
    description: "Louisiana-spiced buttermilk chicken sandwiches, Cajun fries, and warm flaky biscuits.",
    editorialStory: "Bold Cajun spice meets warm terracotta brick counters along the West Atrium.",
    signatureDishes: ["Classic Brioche Chicken Sandwich", "Cajun Spiced Tenders", "Biscuit & Honey Butter"],
    dietaryNotes: ["Contains poultry & dairy"],
  },
  {
    name: "Wendy's",
    slug: "wendys",
    cuisine: "Burgers & Grill",
    tags: ["burgers", "crispy", "frosty"],
    description: "Square-grilled heritage burgers, loaded cheesy fries, and signature chocolate Frosty desserts.",
    editorialStory: "Bright brass-trimmed counter positioned along the West Atrium Promenade.",
    signatureDishes: ["Nacho Cheese Burger", "Spicy Aloo Crunch", "Classic Chocolate Frosty"],
    dietaryNotes: ["Vegetarian burger range"],
  },
  {
    name: "Dunkin'",
    slug: "dunkin",
    cuisine: "Desserts & Bakery",
    tags: ["donuts", "coffee", "breakfast", "24x7"],
    description: "Hand-glazed ring donuts, filled Berliner pastries, and chilled iced coffees around the clock.",
    editorialStory: "Vibrant morning bakery stop welcoming early arrivals from the grand central portal.",
    signatureDishes: ["Boston Kreme Donut", "Dark Roast Iced Coffee", "Choco Frosted Box of 6"],
    dietaryNotes: ["Eggless donut selections"],
    hours: "24×7 Concept Service",
  },
  {
    name: "Tim Hortons",
    slug: "tim-hortons",
    cuisine: "Café & Roastery",
    tags: ["coffee", "timbits", "bakery"],
    description: "Signature Double Double brews, French Vanilla lattes, bite-sized Timbits, and grilled café melts.",
    editorialStory: "A comforting north-lit corner stall adjacent to the East Arcade concourse.",
    signatureDishes: ["French Vanilla Cappuccino", "Assorted Timbits Pack", "Maple Glazed Cruller"],
    dietaryNotes: ["Vegetarian snack wraps"],
  },
  {
    name: "Krispy Kreme",
    slug: "krispy-kreme",
    cuisine: "Desserts & Bakery",
    tags: ["donuts", "glazed", "sweets"],
    description: "Melt-in-the-mouth Original Glazed doughnuts served fresh beneath a warm brass showcase light.",
    editorialStory: "Designed around an open glazing theatre window along the East Pavilion.",
    signatureDishes: ["Original Glazed Ring", "New York Cheesecake Doughnut", "Salted Caramel Chiller"],
    dietaryNotes: ["100% Eggless range"],
  },
  {
    name: "Baskin-Robbins",
    slug: "baskin-robbins",
    cuisine: "Desserts & Bakery",
    tags: ["ice-cream", "sundaes", "late-night"],
    description: "Thirty-one rotating scoops of rich ice cream, Belgian waffle cones, and late-night hot fudge sundaes.",
    editorialStory: "Family-favourite dessert kiosk right beside the East Atrium seating islands.",
    signatureDishes: ["Mississippi Mud Cup", "Pralines 'n Cream Cone", "Hot Fudge Brownie Sundae"],
    dietaryNotes: ["Eggless scoops & sorbets"],
  },
  {
    name: "Häagen-Dazs",
    slug: "haagen-dazs",
    cuisine: "Desserts & Bakery",
    tags: ["gelato", "ice-cream", "luxury"],
    description: "Velvety artisanal ice creams crafted with Belgian chocolate, Madagascar vanilla, and roasted nuts.",
    editorialStory: "Polished brass-and-marble dessert counter anchored in the East Pavilion lounge.",
    signatureDishes: ["Belgian Chocolate Waffle Plate", "Salted Caramel Fondue", "Macadamia Nut Brittle"],
    dietaryNotes: ["Vegetarian", "Gluten-free scoop options"],
  },
  {
    name: "Belgian Waffle Co.",
    slug: "belgian-waffle-co",
    cuisine: "Desserts & Bakery",
    tags: ["waffles", "chocolate", "pancakes", "24x7"],
    description: "Crisp golden waffle pockets filled warm with dark ganache, lotus biscoff, and roasted hazelnut spread.",
    editorialStory: "Sweet aromas drifting toward the courtyard seating cluster well past midnight.",
    signatureDishes: ["Triple Chocolate Waffwich", "Lotus Biscoff Crunch", "Naked Nutella Mini Pancakes"],
    dietaryNotes: ["100% Vegetarian & Eggless"],
    hours: "24×7 Concept Service",
  },
  {
    name: "Barista",
    slug: "barista",
    cuisine: "Café & Roastery",
    tags: ["espresso", "coffee", "sandwiches"],
    description: "Classic Indian espresso house pouring smooth cappuccinos, Brrrista frappes, and toasted club sandwiches.",
    editorialStory: "Warm timber lounge booths along the East Promenade inviting unhurried conversations.",
    signatureDishes: ["Brrrista Classic Frappe", "Masala Chicken Puff", "Dark Mocha Espresso"],
    dietaryNotes: ["Vegetarian & non-veg café fare"],
  },
  {
    name: "Chaayos",
    slug: "chaayos",
    cuisine: "Tea & Chai",
    tags: ["chai", "indian", "snacks", "24x7"],
    description: "Meri Wali Chai brewed to 12,000 personal combinations with bun maska, keema pav, and crisp pakoras.",
    editorialStory: "Celebrating India's timeless railway chai culture right inside the East Atrium spine.",
    signatureDishes: ["Kulhad Adrak Elaichi Chai", "Bun Maska Jam", "Loaded Paneer Paratha"],
    dietaryNotes: ["Extensive vegetarian street-food menu"],
    featured: true,
    hours: "24×7 Concept Service",
  },
  {
    name: "Chai Point",
    slug: "chai-point",
    cuisine: "Tea & Chai",
    tags: ["chai", "assam-tea", "poha", "24x7"],
    description: "Single-estate Assam and Himalayan leaf teas brewed fresh alongside morning poha, samosas, and poha bowls.",
    editorialStory: "A tribute to Assam's tea heritage stationed along the East Atrium concourse.",
    signatureDishes: ["Assam Ginger Leaf Chai", "Classic Bun Samosa", "Indori Poha Bowl"],
    dietaryNotes: ["Vegetarian snacks", "Vegan black & green teas"],
    hours: "24×7 Concept Service",
  },
  {
    name: "Haldiram's",
    slug: "haldirams",
    cuisine: "Indian & Regional",
    tags: ["chaat", "thali", "sweets", "vegetarian"],
    description: "Crisp street-style chaat, steaming raj kachori, classic North Indian thalis, and heritage mithai.",
    editorialStory: "An expansive heritage dining counter anchoring the East Culinary Atrium.",
    signatureDishes: ["Raj Kachori Deluxe", "Chole Bhature Platter", "Kesar Jalebi & Rabri"],
    dietaryNotes: ["100% Pure Vegetarian"],
    featured: true,
  },
  {
    name: "Bikanervala",
    slug: "bikanervala",
    cuisine: "Indian & Regional",
    tags: ["sweets", "vegetarian", "chaat", "thali"],
    description: "Royal Rajasthani sweets, crunchy bikaneri chaats, crispy dosas, and festive gift hampers.",
    editorialStory: "Warm sandstone and brass detailing echoing North Indian sweet emporia.",
    signatureDishes: ["Dahi Bhalla Papdi Chaat", "Special Maharaja Thali", "Kaju Katli Gift Box"],
    dietaryNotes: ["100% Pure Vegetarian"],
  },
  {
    name: "Wow! Momo",
    slug: "wow-momo",
    cuisine: "Pan-Asian & Momos",
    tags: ["momos", "dumplings", "street-food"],
    description: "Steamed, pan-fried darjeeling momos, molten cheese moburgs, and fiery Himalayan Schezwan dips.",
    editorialStory: "Beloved Northeastern & Himalayan comfort fare positioned prominently along the Central Concourse.",
    signatureDishes: ["Darjeeling Steamed Chicken Momo", "Pan-Fried Schezwan Paneer Momo", "Chocolate Momo"],
    dietaryNotes: ["Vegetarian & Chicken momos"],
    featured: true,
  },
  {
    name: "Wow! China",
    slug: "wow-china",
    cuisine: "Pan-Asian & Momos",
    tags: ["chinese", "noodles", "wok", "rice"],
    description: "Wok-tossed chilli garlic noodles, crispy honey lotus stems, and bold desi-Chinese bowls.",
    editorialStory: "Sizzling open wok bar adjacent to the Central Atrium dining deck.",
    signatureDishes: ["Chilli Garlic Hakka Noodles", "Crispy Honey Chilli Potato", "Manchurian Gravy Bowl"],
    dietaryNotes: ["Vegetarian & Non-Vegetarian wok bowls"],
  },
  {
    name: "Rolls Mania",
    slug: "rolls-mania",
    cuisine: "Mexican & Wraps",
    tags: ["kathi-rolls", "wraps", "quick-service"],
    description: "Flaky laccha paratha rolls stuffed with smoky tikka fillings, pickled onions, and mint chutney.",
    editorialStory: "Tailored for fast commuter handoffs right off the Foyer Cross-Walk.",
    signatureDishes: ["Double Egg Chicken Bhuna Roll", "Paneer Makhani Roll", "Cheesy Corn Wrap"],
    dietaryNotes: ["Vegetarian & Egg/Chicken options"],
  },
  {
    name: "Theobroma",
    slug: "theobroma",
    cuisine: "Desserts & Bakery",
    tags: ["bakery", "brownies", "patisserie", "coffee"],
    description: "Cult-favourite dense chocolate brownies, buttery croissants, celebratory cakes, and sourdough loaves.",
    editorialStory: "Nestled inside the Front Heritage Pavilion so fresh pastry fragrances greet every visitor.",
    signatureDishes: ["Overload Chocolate Brownie", "Dutch Truffle Pastry", "Fresh Berry Cheesecake"],
    dietaryNotes: ["Eggless & classic French patisserie"],
    featured: true,
  },
  {
    name: "Third Wave Coffee",
    slug: "third-wave-coffee",
    cuisine: "Café & Roastery",
    tags: ["specialty-coffee", "roastery", "pour-over"],
    description: "Indian specialty Arabica roasts brewed as V60 pour-overs, cold brews, and velvety spiced lattes.",
    editorialStory: "Bright roastery counter on the Central Concourse spine with viewlines toward the atrium skylight.",
    signatureDishes: ["Classic Dry Cappuccino", "La Vie En Rose Cold Brew", "Avocado Sourdough Toast"],
    dietaryNotes: ["Plant-milk friendly", "Vegan snacks"],
    featured: true,
  },
  {
    name: "Blue Tokai",
    slug: "blue-tokai",
    cuisine: "Café & Roastery",
    tags: ["specialty-coffee", "beans", "bakery"],
    description: "Farm-traceable Indian single-estate coffees roasted in small batches alongside artisan sourdough tartines.",
    editorialStory: "Warm timber shelving lined with whole-bean bags along the Central Concourse.",
    signatureDishes: ["Attikan Estate Pour-Over", "Vietnamese Iced Coffee", "Cinnamon Babka Slice"],
    dietaryNotes: ["Dairy-free alt-milks", "Vegetarian bakes"],
  },
  {
    name: "California Burrito",
    slug: "california-burrito",
    cuisine: "Mexican & Wraps",
    tags: ["burrito", "bowls", "healthy", "salads"],
    description: "Build-your-own rice bowls, grilled fajita burritos, fresh pico de gallo, and house-made guacamole.",
    editorialStory: "Vibrant fresh-prep bar offering bright vegetarian and high-protein meals in the Central Hall.",
    signatureDishes: ["Crispy Mushroom Rice Bowl", "Grilled Peri-Peri Chicken Burrito", "Fresh Guac & Chips"],
    dietaryNotes: ["Vegan-friendly bowls", "Gluten-free rice base"],
  },
  {
    name: "Sbarro",
    slug: "sbarro",
    cuisine: "Pizza & Italian",
    tags: ["pizza", "ny-slice", "stromboli"],
    description: "Oversized New York-style hand-stretched pizza slices, folded strombolis, and cheesy garlic knots.",
    editorialStory: "Glass-fronted slice counter glowing with warm stone-oven heat in the South Concourse.",
    signatureDishes: ["NY Classic Cheese Slice", "Spinach & Mushroom Stromboli", "Pepperoni Fold"],
    dietaryNotes: ["Vegetarian slices available"],
  },
  {
    name: "Sagar Ratna",
    slug: "sagar-ratna",
    cuisine: "Indian & Regional",
    tags: ["south-indian", "dosa", "idli", "filter-coffee"],
    description: "Crisp ghee roast dosas, pillowy steamed idlis, tangy sambar, and frothy brass-tumbler filter coffee.",
    editorialStory: "Warm brass accents honoring classic South Indian tiffin houses near the Atrium Promenade.",
    signatureDishes: ["Mysore Masala Dosa", "Ghee Pongal & Vada", "Madras Filter Kaapi"],
    dietaryNotes: ["100% Pure Vegetarian"],
  },
  {
    name: "Saravana Bhavan",
    slug: "saravana-bhavan",
    cuisine: "Indian & Regional",
    tags: ["south-indian", "vegetarian", "dosa", "meals"],
    description: "Traditional South Indian vegetarian tiffins, mini rava idlis, uthappams, and banana-leaf inspired meals.",
    editorialStory: "Serene courtyard-facing kitchen serving light, nourishing plates from early dawn onward.",
    signatureDishes: ["Rava Onion Masala Dosa", "14-Piece Mini Idli Sambar", "Sweet Kesari Bath"],
    dietaryNotes: ["100% Pure Vegetarian"],
  },
  {
    name: "Moti Mahal",
    slug: "moti-mahal",
    cuisine: "Indian & Regional",
    tags: ["tandoori", "north-indian", "biryani", "naan"],
    description: "Heritage tandoori classics, slow-simmered makhani gravies, charred kebabs, and blistered garlic naan.",
    editorialStory: "Deep terracotta masonry surround framing glowing charcoal tandoor ovens.",
    signatureDishes: ["Classic Tandoori Chicken", "Dal Makhani & Butter Naan", "Paneer Tikka Lababdar"],
    dietaryNotes: ["Vegetarian & Non-Vegetarian Mughlai fare"],
  },
  {
    name: "Biryani Blues",
    slug: "biryani-blues",
    cuisine: "Indian & Regional",
    tags: ["biryani", "kebab", "hyderabadi"],
    description: "Fragrant earthen-handi dum biryanis sealed with saffron basmati, crisp fried onions, and cool burhani raita.",
    editorialStory: "Positioned along the Atrium Commons where handi aromas anchor the central hall.",
    signatureDishes: ["Hyderabadi Chicken Dum Biryani", "Subz Paneer Handi", "Galouti Kebab Plate"],
    dietaryNotes: ["Vegetarian & Non-Vegetarian handis"],
  },
  {
    name: "Nando's",
    slug: "nandos",
    cuisine: "Burgers & Grill",
    tags: ["peri-peri", "flame-grilled", "platters"],
    description: "Flame-grilled African bird's-eye chilli PERi-PERi chicken, spiced rice, and garlic-herb pita wraps.",
    editorialStory: "Warm earthy woodwork and vibrant PERi-PERi display facing the North Atrium Commons.",
    signatureDishes: ["Quarter Flame-Grilled Chicken", "PERi-PERi Paneer Wrap", "Spicy Rice & Halloumi"],
    dietaryNotes: ["Custom spice levels", "Vegetarian halloumi & paneer"],
    featured: true,
  },
  {
    name: "Brahmaputra Kitchen",
    slug: "brahmaputra-kitchen",
    cuisine: "Indian & Regional",
    tags: ["assamese", "regional", "thali", "heritage", "local"],
    description: "Original concept celebrating Assamese culinary traditions: Joha rice thalis, bamboo-shoot curries, and black sesame delicacies.",
    editorialStory: "Our flagship fictional regional dining room honoring riverine flavours along the North Anchor promenade.",
    signatureDishes: ["Assamese Heritage Joha Thali", "Khar & Aloo Pitika Platter", "Til Pitha & Jaggery Cream"],
    dietaryNotes: ["Vegetarian & River-Fish regional specialties"],
    featured: true,
    independent: true,
  },
  {
    name: "Platform Nine Roasters",
    slug: "platform-nine-roasters",
    cuisine: "Tea & Chai",
    tags: ["assam-tea", "artisanal", "heritage", "coffee", "24x7"],
    description: "Original craft tea & coffee bar pairing Upper Assam second-flush orthodox teas with Meghalaya Arabica pour-overs.",
    editorialStory: "Designed as an intimate brass-and-mahogany tasting bar right in the Front Pavilion Foyer.",
    signatureDishes: ["Upper Assam Orthodox Second Flush", "Smoked Cardamom Cold Brew", "Black Rice Tea Cake"],
    dietaryNotes: ["Dairy-free & vegan infusions"],
    featured: true,
    independent: true,
    hours: "24×7 Concept Service",
  },
  {
    name: "Khorika Smoke House",
    slug: "khorika-smoke-house",
    cuisine: "Burgers & Grill",
    tags: ["grill", "skewers", "northeastern", "smoked"],
    description: "Original charcoal-skewered grill kitchen serving bhut jolokia glazes, smoked herb mushrooms, and charred flatbreads.",
    editorialStory: "Dramatic copper exhaust hood and ember-lit pass on the North Culinary Anchor row.",
    signatureDishes: ["Smoked Bhut Jolokia Skewers", "Charred Bamboo Mushroom Melt", "Herb-Crusted Flatbread"],
    dietaryNotes: ["Vegetarian grill & poultry skewers"],
    independent: true,
  },
  {
    name: "Pitha & Patisserie",
    slug: "pitha-and-patisserie",
    cuisine: "Desserts & Bakery",
    tags: ["assamese", "desserts", "bakery", "fusion"],
    description: "Original dessert atelier reimagining Assamese black-rice pithas, jaggery tarts, and cardamom mille-feuille.",
    editorialStory: "Soft alabaster stone counter illuminated beneath the atrium skylight.",
    signatureDishes: ["Black Rice & Coconut Tart", "Caramelized Til Pitha Mille-Feuille", "Gondhoraj Lemon Posset"],
    dietaryNotes: ["100% Eggless artisanal pastry"],
    independent: true,
  },
  {
    name: "Gauge 1676 Tapas Bar",
    slug: "gauge-1676-tapas-bar",
    cuisine: "Pan-Asian & Momos",
    tags: ["late-night", "small-plates", "mocktails", "24x7"],
    description: "Original broad-gauge small-plates salon offering steam buns, spiced skewers, and zero-proof botanical elixirs.",
    editorialStory: "Named after India's broad-gauge track width, anchoring late-evening dining on the North Anchor row.",
    signatureDishes: ["Smoked Mushroom Bao Duo", "Gondhoraj Ginger Highball (Zero-Proof)", "Crispy Lotus Stem Plates"],
    dietaryNotes: ["Zero-proof craft beverages", "Vegan tapas available"],
    independent: true,
    hours: "24×7 Concept Service",
  },
];

const CUISINE_IMAGES: Record<CuisineCategory, { hero: string; thumb: string }> = {
  "Burgers & Grill": {
    hero: "/media/food/grill-feast.png",
    thumb: "/media/food/grill-feast.png",
  },
  "Pizza & Italian": {
    hero: "/media/food/artisan-pizza.png",
    thumb: "/media/food/artisan-pizza.png",
  },
  "Café & Roastery": {
    hero: "/media/food/cafe-roastery.png",
    thumb: "/media/food/cafe-roastery.png",
  },
  "Indian & Regional": {
    hero: "/media/food/regional-thali.png",
    thumb: "/media/food/regional-thali.png",
  },
  "Pan-Asian & Momos": {
    hero: "/media/food/pan-asian-momos.png",
    thumb: "/media/food/pan-asian-momos.png",
  },
  "Desserts & Bakery": {
    hero: "/media/food/patisserie-waffles.png",
    thumb: "/media/food/patisserie-waffles.png",
  },
  "Mexican & Wraps": {
    hero: "/media/food/wraps-bowls.png",
    thumb: "/media/food/wraps-bowls.png",
  },
  "Tea & Chai": {
    hero: "/media/food/assam-chai.png",
    thumb: "/media/food/assam-chai.png",
  },
};

const outletUnits = floorplan.units.filter((u) => u.kind === "outlet");

export const OUTLETS: Outlet[] = SEEDS.map((seed, index) => {
  const unit = outletUnits[index];
  const media = CUISINE_IMAGES[seed.cuisine];
  return {
    id: `outlet-${unit.unitId.toLowerCase()}`,
    unitId: unit.unitId,
    objectName: unit.objectName,
    slug: seed.slug,
    name: seed.name,
    cuisine: seed.cuisine,
    tags: seed.tags,
    description: seed.description,
    editorialStory: seed.editorialStory,
    floor: unit.floor,
    zone: unit.zone,
    openingHoursConcept: seed.hours ?? "08:00 – 01:00 (24×7 Access Zone)",
    signatureDishes: seed.signatureDishes,
    menuPreview: seed.signatureDishes.map((dish, i) => ({
      name: dish,
      note: i === 0 ? "House Signature Selection" : i === 1 ? "Guest Favourite" : "All-Day Counter Special",
      dietary: seed.dietaryNotes.some((d) => d.toLowerCase().includes("pure vegetarian") || d.toLowerCase().includes("eggless"))
        ? "Veg"
        : i === 2
          ? "Veg"
          : "Non-Veg",
      priceConcept: "Illustrative Menu",
    })),
    dietaryNotes: seed.dietaryNotes,
    heroImage: media.hero,
    thumbnail: media.thumb,
    featured: Boolean(seed.featured),
    isIndependentConcept: Boolean(seed.independent),
    isIllustrative: true,
    position: unit.position as [number, number, number],
    nodeId: unit.nodeId,
    cameraPosition: unit.cameraPosition as [number, number, number],
    cameraTarget: unit.cameraTarget as [number, number, number],
  };
});

export const CUISINE_CATEGORIES: CuisineCategory[] = [
  "Indian & Regional",
  "Café & Roastery",
  "Tea & Chai",
  "Pizza & Italian",
  "Burgers & Grill",
  "Pan-Asian & Momos",
  "Mexican & Wraps",
  "Desserts & Bakery",
];

export function getOutletBySlug(slug: string): Outlet | undefined {
  return OUTLETS.find((o) => o.slug === slug);
}
