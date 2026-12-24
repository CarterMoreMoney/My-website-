/* =====================================================================
   YOUR SHOP. This is the only file you need to edit day to day.

   price : a number in cedis, e.g. price: 250   (null shows "Ask for price")
   sizes : e.g. ["M", "L"]                       ([] hides the size choice)
   photo : a file in the images folder. If the file isn't there yet, the
           site shows a simple shape until you upload it.
   wall  : the background colour behind the piece.
   focus : which part of a cropped photo to keep, e.g. "50% 0" keeps the top.
   more  : extra photos, e.g. more: ["back.webp", "side.webp"]
   whole : true shows the full photo on the wall colour instead of cropping it.
   sold  : add  sold: true  to mark a piece as sold.
   in    : the collection it belongs to. also: ["jackets"] lists it in a second one.
   brand : e.g. brand: "Nike"  puts the piece under that brand. Genuine items only.
   state : "New" or "Pre-owned", shown next to the brand.
   ===================================================================== */
const SHOP = {
  whatsapp: "233202451751",
  currency: "GH₵"
};

const COLLECTIONS = [
  { id: "thrift",     name: "Thrift",     wall: "#8fb4cf" },
  { id: "hoodies",    name: "Hoodies",    wall: "#c2361e", light: true },
  { id: "sneakers",   name: "Sneakers",   wall: "#8fb4cf" },
  { id: "jackets",    name: "Jackets",    wall: "#9fc3dc" },
  { id: "tees",       name: "T-shirts",   wall: "#c3b2ea" },
  { id: "polos",      name: "Polos",      wall: "#e9dcc0" },
  { id: "jeans",      name: "Jeans",      wall: "#f5b38a" },
  { id: "shirts",     name: "Shirts",     wall: "#9fd0e6" },
  { id: "knitwear",   name: "Knitwear",   wall: "#e98a78" },
  { id: "watches",    name: "Watches",    wall: "#33383f", light: true },
  { id: "trackpants", name: "Track pants", wall: "#b5dcc4" },
  { id: "bags",       name: "Bags",       wall: "#f2b32c" },
  { id: "spectacles", name: "Spectacles", wall: "#f58a3c" },
  { id: "jewellery",  name: "Jewellery",  wall: "#1c2350", light: true },
  { id: "socks",      name: "Socks",      wall: "#5c3230", light: true },
  { id: "caps",       name: "Caps",       wall: "#b5dcc4" }
];

const ALL_SIZES = ["S", "M", "L", "XL"];
const JEAN_SIZES = ["28", "30", "32", "34", "36", "38"];
const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45"];

/* Shop by brand. Delete any line you don't sell, or copy one to add a brand.
   "kinds" are the types of item shoppers can ask you for, from the list below. */
const KINDS = {
  sneakers: { shop: "sneakers", name: "Sneakers", photo: "kind-sneaker-white.webp", sizes: SHOE_SIZES },
  tees:     { shop: "tees", name: "T-shirts", photo: "kind-tee-white.webp",     sizes: ALL_SIZES },
  hoodies:  { shop: "hoodies", name: "Hoodies",  photo: "art-hoodie-grey.webp",    sizes: ALL_SIZES },
  polos:    { shop: "polos", name: "Polos",    photo: "kind-polo-navy.webp",     sizes: ALL_SIZES },
  jackets:  { shop: "jackets", name: "Jackets",  photo: "kind-puffer.webp",        sizes: ALL_SIZES },
  denim:    { shop: "jackets", name: "Denim jackets", photo: "art-denim.webp",     sizes: ALL_SIZES },
  jeans:    { shop: "jeans", name: "Jeans",    photo: "kind-jeans.webp",         sizes: JEAN_SIZES },
  shirts:   { shop: "shirts", name: "Shirts", photo: "real-pinstripe.webp", sizes: ALL_SIZES },
  watches:  { shop: "watches", name: "Watches", photo: "watch-blue.webp", sizes: [] },
  trackpants: { shop: "trackpants", name: "Track pants", photo: "real-trackpants.webp", sizes: ALL_SIZES },
  caps:     { shop: "caps", name: "Caps",     photo: "kind-cap-navy.webp",      sizes: [] },
  bags:     { shop: "bags", name: "Backpacks", photo: "kind-backpack.webp",     sizes: [] },
  handbags: { shop: "bags", name: "Handbags", photo: "art-bag-leather.webp",    sizes: [] },
  glasses:  { shop: "spectacles", name: "Glasses",  photo: "trend-glasses.webp",      sizes: [] }
};
const BRANDS = [
  { name: "Nike",            photo: "real-dunk.webp", full: true, wall: "#f58a3c", kinds: ["sneakers", "tees", "hoodies", "caps", "bags"] },
  { name: "Adidas",          photo: "real-samba.webp", full: true, wall: "#8fb4cf", kinds: ["sneakers", "tees", "hoodies", "caps", "bags"] },
  { name: "Jordan",          photo: "real-jordan.webp", full: true,   wall: "#f2c94c", kinds: ["sneakers", "tees", "hoodies", "caps"] },
  { name: "New Balance",     photo: "real-nblime.webp", full: true,  wall: "#b5dcc4", kinds: ["sneakers", "tees", "hoodies"] },
  { name: "Puma",            photo: "real-pumasuede.webp", full: true,     wall: "#f0a9b8", kinds: ["sneakers", "jackets", "trackpants", "tees", "hoodies", "caps"] },
  { name: "Levi’s",          photo: "real-levis.webp", full: true,         wall: "#f5b38a", kinds: ["jeans", "denim", "tees"] },
  { name: "Ralph Lauren",    photo: "kind-polo-navy.webp",     wall: "#e9dcc0", kinds: ["polos", "tees", "hoodies", "caps"] },
  { name: "Lacoste",         photo: "kind-polo-green.webp",    wall: "#f2b32c", kinds: ["polos", "tees", "sneakers", "caps"] },
  { name: "The North Face",  photo: "kind-puffer.webp",        wall: "#9fc3dc", kinds: ["jackets", "hoodies", "tees", "bags"] },
  { name: "Tommy Hilfiger",  photo: "kind-tee-white.webp",     wall: "#c3b2ea", kinds: ["tees", "polos", "hoodies", "jeans"] },
  { name: "Champion",        photo: "art-hoodie-grey.webp",    wall: "#ffa27f", kinds: ["hoodies", "tees", "caps"] },
  { name: "Carhartt",        photo: "art-hoodie-black.webp",   wall: "#d9b26a", kinds: ["jackets", "hoodies", "tees", "caps"] },
  { name: "New Era",         photo: "kind-cap-navy.webp",      wall: "#f0a9b8", kinds: ["caps", "tees"] },
  { name: "Vans",            photo: "kind-cap-cream.webp",     wall: "#e8574a", kinds: ["sneakers", "tees", "hoodies", "caps"] },
  { name: "Coach",           photo: "art-bag-leather.webp",    wall: "#b5dcc4", kinds: ["handbags", "glasses"] },
  { name: "Diesel",          photo: "real-racing.webp", full: true, wall: "#f58a3c", kinds: ["jackets", "jeans", "tees", "watches"] },
  { name: "Fossil",          photo: "watch-blue.webp", full: true, wall: "#b5dcc4", kinds: ["watches", "handbags"] },
  { name: "Casio",           photo: "watch-gshock.webp", full: true, wall: "#8fb4cf", kinds: ["watches"] },
  { name: "Michael Kors",    photo: "watch-mk.webp", full: true, wall: "#8fb4cf", kinds: ["watches", "handbags"] },
  { name: "Timex",           photo: "watch-timex.webp", full: true, wall: "#8fb4cf", kinds: ["watches"] },
  { name: "Umbro",           photo: "real-umbro.webp", full: true, wall: "#1f5a43", kinds: ["tees", "jackets", "trackpants"] },
  { name: "Converse",        photo: "kind-sneaker-red.webp",   wall: "#9fc3dc", kinds: ["sneakers", "tees"] },
  { name: "Reebok",          photo: "kind-sneaker-grey.webp",  wall: "#ffa27f", kinds: ["sneakers", "tees", "trackpants"] },
  { name: "JanSport",        photo: "kind-backpack.webp",      wall: "#f2c94c", kinds: ["bags"] }
];

/* Lookbook: big photos near the top. "piece" is the item each one opens. */
const LOOKS = [
  { photo: "look-knit.webp",    piece: "fair-isle",      alt: "Laughing couple in red and white patterned jumpers holding gingerbread men" },
  { photo: "look-denim.webp",   piece: "patch-denim",    alt: "Couple back to back in patchwork denim jackets and bold glasses" },
  { photo: "look-racing.webp",  piece: "racing-jacket",  alt: "Man in a cream and orange racing patch jacket" },
  { photo: "look-watches.webp", piece: "watch-gold",     alt: "Hand choosing a watch from a full watch box" },
  { photo: "look-floral.webp",  piece: "red-floral",     alt: "Man in a wine red floral shirt and white shorts" },
  { photo: "look-trio.webp",    piece: "check-blazer",   alt: "Three friends in vintage checks, prints and denim" },
  { photo: "look-relab.webp",   piece: "relab-blue",     alt: "Blue, pink, yellow and grey hoodies laid out together" },
  { photo: "look-court.webp",  piece: "adidas-sweat",   alt: "Man in a bucket hat and colour-block Adidas sweatshirt sitting behind a basketball" },
  { photo: "look-jordan.webp", piece: "jordan-pink",    alt: "Woman in denim holding a pair of pink Jordan high-tops" },
  { photo: "real-trackjacket.webp", piece: "adidas-track", alt: "Man in a black Adidas track jacket against pink and purple light" },
  { photo: "look-hat.webp",     piece: "puma-bucket",    alt: "Woman in a navy Puma bucket hat, round shades and gold bangles" },
  { photo: "real-skipper.webp", piece: "skipper-hoodie", alt: "Two women in pink and black Skipper hoodies" },
  { photo: "look-stop.webp",    piece: "stop-tee",       alt: "Smiling woman in a yellow STOP print T-shirt on a teal background" },
  { photo: "look-stride.webp", piece: "adidas-green",   alt: "White Adidas sneakers with green stripes on a red court" },
  { photo: "real-dunk.webp",   piece: "nike-dunk-pink", alt: "Pink and white Nike sneaker floating over pale blue" },
  { photo: "look-shox.webp",   piece: "nike-shox",      alt: "White Nike Shox worn with grey joggers on stone paving" },
  { photo: "look-check.webp",   piece: "check-coat",     alt: "Man by a lake in a fuzzy mustard check jacket" },
  { photo: "look-jewels.webp",  piece: "gold-chains",    alt: "Man choosing from a red velvet case of rings, chains and watches" },
  { photo: "look-coats.webp",   piece: "coat-black",     alt: "Man in a long black coat and white roll neck among autumn trees" },
  { photo: "look-palm.webp",    piece: "palm-hoodie",    alt: "Man walking in a rust palm tree hoodie and tapestry trousers" },
  { photo: "look-beads.webp",   piece: "watch-mk",       alt: "Silver-tone watch lying on bright beads and bangles" },
  { photo: "look-bermuda.webp", piece: "bermuda-hoodie", alt: "Two women with afros and round sunglasses in black college hoodies" },
  { photo: "look-pumared.webp", piece: "puma-red-racer", alt: "Red Puma shoes hung over a shoulder by their laces" }
];

const PIECES = [
  /* Free stock photos from Pexels, for testing. When you have the real item, use your
     own photo of it, then delete "stock: true" and add the price and state. */
  { id: "nike-dunk-pink", rail: 2, name: "Dunk Low, pink and white", in: "sneakers", brand: "Nike", photo: "cut-dunk.webp", stock: true, cut: true, wall: "#a9d3e6", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Pink and white leather low-top with ribbon laces.", words: "shoes trainers" },
  { id: "jordan-pink", stage: true, rail: 8, name: "Jordan 1 High, pink", in: "sneakers", brand: "Jordan", photo: "real-jordan.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "High-top in washed pink and pale blue.", words: "shoes trainers" },
  { id: "nb-9060", name: "9060, stone grey", in: "sneakers", brand: "New Balance", photo: "cut-nb9060.webp", stock: true, cut: true, wall: "#f2c94c", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Suede and mesh in stone grey with a sculpted cream sole.", words: "shoes trainers" },
  { id: "adidas-samba", stage: true, name: "Samba, white and tan", in: "sneakers", brand: "Adidas", photo: "real-samba.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "White leather with tan stripes and a grey suede toe.", words: "shoes trainers" },
  { id: "nike-shox", name: "Shox, white and silver", in: "sneakers", brand: "Nike", photo: "real-shox.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "All-white runner with a silver heel and column sole.", words: "shoes trainers" },
  { id: "nb-lime", stage: true, name: "Runner, lime and teal", in: "sneakers", brand: "New Balance", photo: "real-nblime.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Lime mesh with teal overlays and a bright blue tongue.", words: "shoes trainers" },
  { id: "adidas-green", name: "Court low, green stripes", in: "sneakers", brand: "Adidas", photo: "real-greenstripe.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "White low-top with three green stripes.", words: "shoes trainers" },
  { id: "adidas-chunky", name: "Chunky trainer, grey and orange", in: "sneakers", brand: "Adidas", photo: "real-chunky.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Soft grey trainer with orange details and a toggle lace.", words: "shoes trainers" },
  { id: "adidas-track", name: "Black track jacket", in: "jackets", brand: "Adidas", photo: "real-trackjacket.webp", stock: true, focus: "50% 8%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Zip-up track jacket with three stripes down each sleeve.", words: "top tracksuit" },
  { id: "adidas-sweat", name: "Colour-block sweatshirt", in: "hoodies", brand: "Adidas", photo: "real-sweatshirt.webp", stock: true, focus: "50% 0", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Cream, green, navy and red sweatshirt with ribbed cuffs.", words: "sweater jumper retro" },

  { id: "relab-blue", rail: 4, name: "Royal blue hoodie", in: "hoodies", brand: "Relab", photo: "real-relab.webp", stock: true, focus: "50% 35%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Bright blue hoodie with raised bubble lettering across the chest.", words: "pullover" },
  { id: "skipper-hoodie", rail: 12, name: "Penguin hoodie, pink or black", in: "hoodies", brand: "Skipper", photo: "real-skipper.webp", stock: true, focus: "50% 4%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Soft pullover with a small crowned penguin on the chest. Tell us which colour you want.", words: "pullover" },
  { id: "bermuda-hoodie", name: "Bermuda Islands hoodie", in: "hoodies", photo: "real-bermuda.webp", stock: true, focus: "50% 4%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Oversized black hoodie with blue college-style lettering.", words: "varsity pullover" },
  { id: "car-hoodie", name: "Purple car back-print hoodie", in: "hoodies", brand: "Wavy Visuals", photo: "real-carhoodie.webp", stock: true, focus: "50% 55%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Black hoodie with a purple sports car across the back.", words: "graphic japanese pullover" },
  { id: "ny91-hoodie", name: "New York 1991 hoodie", in: "hoodies", photo: "real-ny91.webp", stock: true, focus: "50% 40%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Grey hoodie with a green check NY print on the back.", words: "graphic pullover" },
  { id: "script-hoodie", name: "Script print hoodie, black", in: "hoodies", photo: "real-script.webp", stock: true, focus: "50% 4%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Boxy black hoodie with white script and a raw-cut hem.", words: "graphic oversized pullover" },
  { id: "cream-hoodie", name: "Plain cream hoodie", in: "hoodies", photo: "real-creamhoodie.webp", stock: true, focus: "50% 4%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Heavy cream hoodie with dropped shoulders and no print.", words: "blank beige pullover" },
  { id: "plain-black-hoodie", name: "Plain black hoodie", in: "hoodies", photo: "real-plainblack.webp", stock: true, focus: "50% 40%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Heavy black hoodie with dropped shoulders and no print.", words: "blank pullover" },
  { id: "puma-suede", name: "Suede, red and white", in: "sneakers", brand: "Puma", photo: "real-pumasuede.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Red suede low-top with a white side stripe and sole.", words: "shoes trainers" },
  { id: "puma-red-racer", name: "Slim racer, red", in: "sneakers", brand: "Puma", photo: "real-pumared.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Low, slim red suede shoe with a black sole.", words: "shoes trainers" },
  { id: "puma-clyde", name: "Clyde, white with mosaic stripe", in: "sneakers", brand: "Puma", photo: "real-pumaclyde.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "White leather with a colourful patterned side stripe.", words: "shoes trainers" },
  { id: "puma-white", name: "Court low, all white", in: "sneakers", brand: "Puma", photo: "real-pumawhite.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Clean white low-top with a padded mesh tongue.", words: "shoes trainers" },
  { id: "retro-runners", name: "Retro runners, white mix", in: "sneakers", photo: "real-runners.webp", stock: true, draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Two white runners: one with orange and green, one with black stitching. Tell us which you want.", words: "shoes trainers" },
  { id: "stop-tee", name: "Stop print T-shirt, yellow", in: "tees", photo: "real-stoptee.webp", stock: true, focus: "50% 4%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Pale yellow tee with a small STOP print all over.", words: "tshirt top" },
  { id: "hand-tee", name: "String hand T-shirt, stone or black", in: "tees", photo: "real-sstee.webp", stock: true, focus: "50% 12%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Stone tee with a large back print, or black with a small chest logo. Tell us which.", words: "tshirt top graphic" },
  { id: "bekher-tee", name: "Script T-shirt, black", in: "tees", brand: "Bekher", photo: "real-bekher.webp", stock: true, focus: "50% 100%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Oversized black tee with white brush-style lettering.", words: "tshirt top graphic" },
  { id: "keep-going-tee", name: "Keep You Going top, white", in: "tees", photo: "real-keepgoing.webp", stock: true, focus: "50% 60%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "White crew-neck top with a green paint-stroke print.", words: "tshirt sweatshirt graphic" },
  { id: "umbro-shirt", name: "Football shirt, black and gold", in: "tees", brand: "Umbro", photo: "real-umbro.webp", stock: true, focus: "50% 45%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Black football shirt with gold trim and a V-neck.", words: "jersey top" },
  { id: "puma-track-top", name: "Track top, cream and blue", in: "jackets", brand: "Puma", photo: "real-pumatrack.webp", stock: true, focus: "50% 25%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Zip-up track top with blue shoulders and red side panels.", words: "jacket tracksuit retro" },
  { id: "puma-track-pants", name: "Side-stripe track pants, white", in: "trackpants", brand: "Puma", photo: "real-trackpants.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Loose white track pants with a taped side stripe and drawstring.", words: "joggers trousers bottoms" },
  { id: "puma-bucket", name: "Bucket hat, navy", in: "caps", brand: "Puma", photo: "real-buckethat.webp", stock: true, focus: "50% 12%", draw: "cap", sizes: [], price: null, note: "Navy cotton bucket hat with a white logo.", words: "hat" },
  { id: "check-coat", rail: 1, name: "Fuzzy check jacket", in: "jackets", photo: "real-check1.webp", stock: true, more: ["real-check2.webp", "real-check3.webp"], draw: "jacket", sizes: ALL_SIZES, price: null, note: "Thick brushed wool-look check in mustard, cream and black, with snap buttons.", words: "coat plaid shacket" },
  { id: "red-leather", name: "Red leather bomber", in: "jackets", brand: "Avirex", photo: "real-redleather.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Deep red bomber with striped cuffs and a chest logo.", words: "coat" },
  { id: "racing-jacket", rail: 3, name: "Racing patch jacket", in: "jackets", brand: "Diesel", photo: "real-racing.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Cream and orange snap jacket covered in racing patches.", words: "varsity motorsport" },
  { id: "biker-black", name: "Black biker jacket", in: "jackets", photo: "real-biker.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Black jacket with an off-centre zip and zipped pockets.", words: "leather coat" },
  { id: "patch-denim", rail: 6, name: "Patchwork denim jacket", in: "jackets", photo: "real-patchdenim.webp", stock: true, also: ["thrift"], draw: "jacket", sizes: ALL_SIZES, price: null, note: "Mixed-blue denim with chains. One is checked, one is patched. Tell us which.", words: "jeans" },
  { id: "levis-jacket", name: "Washed denim jacket", in: "jackets", brand: "Levi’s", photo: "real-levis.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Faded blue denim jacket with chest pockets.", words: "jeans trucker" },
  { id: "painted-denim", name: "Hand-painted denim jacket", in: "jackets", photo: "real-painted.webp", stock: true, also: ["thrift"], draw: "jacket", sizes: ALL_SIZES, price: null, note: "Pale denim with a painted black back panel.", words: "jeans art" },
  { id: "light-denim", name: "Light denim jacket", in: "jackets", photo: "real-lightdenim.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Pale blue denim with small ripped details.", words: "jeans" },
  { id: "raw-denim", name: "Dark denim set", in: "jackets", photo: "real-rawdenim.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Dark denim jacket with painted flowers and frayed cuffs, shown with matching jeans.", words: "jeans" },
  { id: "white-track", name: "White track jacket", in: "jackets", photo: "real-whitetrack.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "White jacket with black snap-button sleeves and green side panels.", words: "tracksuit retro" },
  { id: "olive-puffer", name: "Olive hooded puffer", in: "jackets", photo: "real-olivepuffer.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Padded olive jacket with a deep hood.", words: "coat winter" },
  { id: "beige-puffer", name: "Beige hooded puffer", in: "jackets", photo: "real-beigepuffer.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Padded beige jacket with black zips and a hood.", words: "coat winter" },
  { id: "black-bomber", name: "Black bomber jacket", in: "jackets", photo: "real-blackbomber.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Plain black bomber with a ribbed collar.", words: "" },
  { id: "quilted-bomber", name: "Quilted bomber, navy", in: "jackets", photo: "real-quilted.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Diamond-quilted navy bomber with ribbed cuffs.", words: "" },
  { id: "check-blazer", name: "Oversized check blazer", in: "jackets", photo: "real-blazer.webp", stock: true, also: ["thrift"], draw: "jacket", sizes: ALL_SIZES, price: null, note: "Brown double-breasted blazer with a loose fit.", words: "suit" },
  { id: "camel-coat", name: "Long camel coat", in: "jackets", photo: "real-camelcoat.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Knee-length camel coat with a soft collar.", words: "overcoat" },
  { id: "beige-coat", name: "Long beige coat", in: "jackets", photo: "real-beigecoat.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Straight beige coat with big patch pockets.", words: "overcoat" },
  { id: "olive-coat", name: "Belted olive coat", in: "jackets", photo: "real-olivecoat.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Long olive coat with wide lapels and a tie belt.", words: "overcoat" },
  { id: "coat-black", name: "Stand-collar coat, black", in: "jackets", photo: "real-coatblack.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Smart black coat with a stand-up collar and two buttons.", words: "overcoat" },
  { id: "coat-brown", name: "Stand-collar coat, brown", in: "jackets", photo: "real-coatbrown.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Smart brown coat with a stand-up collar and two buttons.", words: "overcoat" },
  { id: "coat-tan", name: "Stand-collar coat, tan", in: "jackets", photo: "real-coattan.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Smart tan coat with a stand-up collar and two buttons.", words: "overcoat" },
  { id: "fair-isle", rail: 10, name: "Patterned jumper, red or white", in: "knitwear", photo: "real-fairisle.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Soft knit with a snowflake or zigzag yoke. Tell us which colour you want.", words: "sweater christmas" },
  { id: "chunky-knit", name: "Chunky knit jumper, cream or brown", in: "knitwear", photo: "real-cable.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Cream cable knit or brown ribbed knit. Tell us which.", words: "sweater" },
  { id: "club-hoodie", name: "Football club hoodie, white or brown", in: "hoodies", brand: "Adidas", photo: "real-clubhoodie.webp", stock: true, draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Heavy hoodie with a club badge and striped sleeves. Tell us which colour.", words: "pullover real madrid" },
  { id: "palm-hoodie", name: "Palm tree hoodie, rust", in: "hoodies", photo: "real-palmhoodie.webp", stock: true, focus: "50% 60%", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Rust-orange hoodie with a palm tree print.", words: "pullover graphic" },
  { id: "cutie-hoodie", name: "Cutie Chaos hoodie, navy", in: "hoodies", photo: "real-cutie.webp", stock: true, draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Navy hoodie with college-style letters and a heart on the sleeve.", words: "pullover" },
  { id: "red-floral", rail: 7, name: "Floral shirt, wine red", in: "shirts", photo: "real-redfloral.webp", stock: true, focus: "50% 90%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short-sleeved wine red shirt with white flowers.", words: "hawaiian summer" },
  { id: "leaf-shirt", name: "Leaf print shirt, teal", in: "shirts", photo: "real-leafshirt.webp", stock: true, focus: "50% 100%", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short-sleeved white shirt with big teal leaves.", words: "hawaiian summer" },
  { id: "tropical-shirt", name: "Tropical print shirt", in: "shirts", photo: "real-tropical.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short-sleeved shirt with green and yellow leaves. More prints on the rail.", words: "hawaiian summer vintage" },
  { id: "stripe-shirt", name: "Striped shirt, green", in: "shirts", brand: "EQ Jeans", photo: "real-stripeshirt.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Long-sleeved shirt in wide green and white stripes. Other colours shown behind.", words: "" },
  { id: "eq-floral", name: "Small flower shirt", in: "shirts", brand: "EQ Jeans", photo: "real-eqfloral.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short-sleeved shirt in pink, mint or grey. Tell us which colour.", words: "summer" },
  { id: "pinstripe", name: "Pinstripe shirt, white", in: "shirts", brand: "EQ Jeans", photo: "real-pinstripe.webp", stock: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "White shirt with thin dark stripes and a chest pocket.", words: "formal" },
  { id: "mustard-check", name: "Mustard check shirt", in: "shirts", photo: "real-mustard.webp", stock: true, also: ["thrift"], draw: "jacket", sizes: ALL_SIZES, price: null, note: "Warm mustard check with chest pockets.", words: "flannel plaid" },
  { id: "abstract-shirt", name: "Colour splash shirt", in: "shirts", photo: "real-printshirt.webp", stock: true, also: ["thrift"], draw: "jacket", sizes: ALL_SIZES, price: null, note: "Long-sleeved shirt in orange, blue and cream shapes.", words: "blouse" },
  { id: "hoseki-jeans", name: "Light wash jeans", in: "jeans", brand: "Hoseki", photo: "real-jeansstack.webp", stock: true, draw: "jacket", sizes: JEAN_SIZES, price: null, note: "Light blue jeans with gold stitching.", words: "denim" },
  { id: "tapestry-trousers", name: "Woven tapestry trousers", in: "jeans", photo: "real-tapestry.webp", stock: true, also: ["thrift"], draw: "jacket", sizes: JEAN_SIZES, price: null, note: "Straight trousers cut from woven tapestry cloth.", words: "pants" },
  { id: "watch-blue", rail: 5, name: "Blue skeleton watch, tan strap", in: "watches", brand: "Fossil", photo: "watch-blue.webp", stock: true, focus: "50% 15%", draw: "bracelet", sizes: [], price: null, note: "See-through dial with a blue bezel and a tan strap.", words: "wristwatch time" },
  { id: "watch-rose", name: "Rose gold-tone sparkle watch", in: "watches", brand: "Fossil", photo: "watch-rose.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "White dial with a ring of small stones.", words: "wristwatch time" },
  { id: "watch-gshock", name: "Rugged sports watch, black", in: "watches", brand: "Casio", photo: "watch-gshock.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "Chunky all-black sports watch.", words: "wristwatch time" },
  { id: "watch-mk", name: "Silver-tone chronograph", in: "watches", brand: "Michael Kors", photo: "watch-mk.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "Silver-tone watch with three small dials and roman numerals.", words: "wristwatch time" },
  { id: "watch-timex", name: "Skeleton watch, white dial", in: "watches", brand: "Timex", photo: "watch-timex.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "White dial with the moving parts on show.", words: "wristwatch time" },
  { id: "watch-gold", name: "Gold-tone watch, black dial", in: "watches", photo: "watch-gold.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "Gold-tone link strap with a black dial.", words: "wristwatch time" },
  { id: "watch-chrono", name: "Steel watch, grey and gold dial", in: "watches", photo: "watch-chrono.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "Steel link strap with gold-tone numbers.", words: "wristwatch time" },
  { id: "watch-leather", name: "Rose gold-tone watch, brown strap", in: "watches", photo: "watch-leather.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "Large dial with a brown textured strap.", words: "wristwatch time" },
  { id: "watch-minimal", name: "Slim watch, tan strap", in: "watches", photo: "watch-minimal.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "Plain white dial, thin dark case and tan strap.", words: "wristwatch time" },
  { id: "watch-white", name: "All-white watch", in: "watches", photo: "watch-white.webp", stock: true, draw: "bracelet", sizes: [], price: null, note: "White case, white dial and white strap.", words: "wristwatch time" },
  { id: "gold-chains", name: "Gold-tone chains", in: "jewellery", photo: "jewel-chains.webp", stock: true, draw: "necklace", sizes: [], price: null, note: "Chunky and slim chains, one with a shell drop. Tell us which.", words: "jewelry jewelries" },
  { id: "gem-earrings", rail: 11, name: "Pink and green drop earrings", in: "jewellery", photo: "jewel-gems.webp", stock: true, draw: "necklace", sizes: [], price: null, note: "Three-stone drops with a sparkling edge.", words: "jewelry jewelries" },
  { id: "stud-earrings", name: "Round sparkle studs", in: "jewellery", photo: "jewel-studs.webp", stock: true, whole: true, wall: "#4b4750", draw: "necklace", sizes: [], price: null, note: "Round clear-stone studs with a halo edge.", words: "jewelry jewelries" },
  { id: "lion-bracelet", name: "Lion head bracelet", in: "jewellery", photo: "jewel-lion.webp", stock: true, draw: "necklace", sizes: [], price: null, note: "Gold-tone double chain with a lion medallion.", words: "jewelry jewelries" },
  { id: "pendant-ring", name: "Clear stone pendant and ring", in: "jewellery", photo: "jewel-pendant.webp", stock: true, draw: "necklace", sizes: [], price: null, note: "Silver-tone pendant and ring with matching stones.", words: "jewelry jewelries" },
  { id: "ring-pair", name: "Band and halo ring", in: "jewellery", photo: "jewel-rings.webp", stock: true, draw: "necklace", sizes: [], price: null, note: "A two-tone band and a sparkling halo ring.", words: "jewelry jewelries" },
  { id: "script-cap", rail: 9, name: "Black script cap", in: "caps", brand: "36 Label", photo: "cap-script.webp", stock: true, draw: "cap", sizes: [], price: null, note: "Black cap with a white stitched logo.", words: "hat baseball" },
  { id: "trucker-caps", name: "Trucker cap, blue, grey or camo", in: "caps", photo: "cap-trucker.webp", stock: true, draw: "cap", sizes: [], price: null, note: "Mesh-back cap with a stitched palm logo. Tell us which colour.", words: "hat baseball" },
  { id: "plain-pair-cap", name: "Plain cap, navy or pink", in: "caps", photo: "cap-pair.webp", stock: true, draw: "cap", sizes: [], price: null, note: "Soft plain cap with no logo. Tell us which colour.", words: "hat baseball" },
  { id: "sp-cap", name: "Black team cap", in: "caps", photo: "cap-sp.webp", stock: true, draw: "cap", sizes: [], price: null, note: "Black cap with red and white stitched letters.", words: "hat baseball" },
  { id: "briefcase", name: "Black leather-look briefcase", in: "bags", photo: "real-briefcase.webp", stock: true, draw: "bag", sizes: [], price: null, note: "Structured briefcase with a flap and a gold-tone lock.", words: "work office" },

  /* Trend samples: original drawings for testing, based on Pinterest's 2027 trends.
     To make one real, swap in your photo, name and price, and delete "sample: true".
     "rail: 1" puts a piece first on the 3D rack, 2 second, and so on.
     "stage: true" puts a sneaker photo on the turntable. */
  { id: "plaid-overshirt", name: "Plaid overshirt", in: "thrift", also: ["jackets"], photo: "trend-plaid.webp", cut: true, hanger: true, sample: true, draw: "jacket", sizes: ALL_SIZES, price: null, note: "Loud red check with two chest pockets. Wear it open over a tee.", words: "shirt jacket flannel checked" },
  { id: "rugby-shirt", name: "Striped rugby shirt", in: "thrift", photo: "trend-rugby.webp", cut: true, hanger: true, sample: true, wall: "#f0a9b8", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Wide berry, cream and green stripes with a white collar.", words: "polo preppy top" },
  { id: "berry-hoodie", name: "Berry two-tone hoodie", in: "hoodies", photo: "trend-hoodie.webp", cut: true, hanger: true, sample: true, wall: "#ffa27f", draw: "hoodie", sizes: ALL_SIZES, price: null, note: "Deep purple body with ripe red sleeves and pocket.", words: "purple red" },
  { id: "beaded-clutch", name: "Beaded flower clutch", in: "bags", photo: "trend-clutch.webp", cut: true, sample: true, draw: "purse", sizes: [], price: null, note: "Flowers picked out in tiny beads, with a gold clasp and chain.", words: "purse evening" },
  { id: "metal-shades", name: "Thin metal shades", in: "spectacles", photo: "trend-glasses.webp", cut: true, sample: true, draw: "glasses", sizes: [], price: null, note: "Slim silver oval frame with berry-to-orange lenses.", words: "glasses sunglasses" },
  { id: "waist-beads", name: "Layered waist beads", in: "jewellery", photo: "trend-beads.webp", cut: true, sample: true, draw: "necklace", sizes: [], price: null, note: "Four strands of bright beads with small gold drops.", words: "jewelry jewelries chain" },
  { id: "argyle-socks", name: "Moss argyle socks", in: "socks", photo: "trend-socks.webp", cut: true, sample: true, draw: "socks", sizes: [], price: null, note: "Knee-high moss green diamonds with berry heels and toes.", words: "green" },
  { id: "newsboy-cap", name: "Checked newsboy cap", in: "caps", photo: "trend-cap.webp", cut: true, sample: true, draw: "cap", sizes: [], price: null, note: "Soft round cap in a green and gold check.", words: "hat plaid" },

  /* Sneakers: original designs for testing. */
  { id: "sunrise-runner", name: "Sunrise runner", in: "sneakers", photo: "shoe-sunrise.webp", cut: true, sample: true, wall: "#8fb4cf", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Cream runner with red and gold rays, a blue heel and an orange toe.", words: "shoes trainers kicks " },
  { id: "plaid-hightop", name: "Plaid high-top", in: "sneakers", photo: "shoe-plaid.webp", cut: true, sample: true, wall: "#f2c94c", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Ankle-high red check with cream laces and a chunky flat sole.", words: "shoes trainers kicks boots plaidstruck" },
  { id: "berry-wave", name: "Berry wave sneaker", in: "sneakers", photo: "shoe-berry.webp", cut: true, sample: true, wall: "#ffa27f", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Deep purple with three bright waves and a thick pale pink sole.", words: "shoes trainers kicks chunky purple" },
  { id: "moss-trail", name: "Moss trail sneaker", in: "sneakers", photo: "shoe-moss.webp", cut: true, sample: true, wall: "#f0a9b8", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Moss green with a leaf on the side, gold laces and a thick trail sole.", words: "shoes trainers kicks hiking green" },
  { id: "peak-court", name: "Peak court sneaker", in: "sneakers", photo: "shoe-court.webp", cut: true, sample: true, wall: "#e8574a", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Clean white low-top with green peaks and a green collar.", words: "shoes trainers kicks white" },

  /* Everyday basics: plain drawings for testing. */
  { id: "puffer-orange", name: "Orange puffer jacket", in: "jackets", photo: "kind-puffer.webp", cut: true, hanger: true, sample: true, wall: "#9fc3dc", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Quilted jacket with a high collar and a full front zip.", words: "coat winter" },
  { id: "puffer-black", name: "Black puffer jacket", in: "jackets", photo: "kind-puffer-black.webp", cut: true, sample: true, wall: "#f2c94c", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Quilted jacket with a high collar and a full front zip.", words: "coat winter" },
  { id: "tee-white", name: "Plain white T-shirt", in: "tees", photo: "kind-tee-white.webp", cut: true, sample: true, wall: "#c3b2ea", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short sleeves and a round neck.", words: "tshirt top" },
  { id: "tee-black", name: "Plain black T-shirt", in: "tees", photo: "kind-tee-black.webp", cut: true, sample: true, wall: "#f0a9b8", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short sleeves and a round neck.", words: "tshirt top" },
  { id: "tee-gold", name: "Gold T-shirt", in: "tees", photo: "kind-tee-gold.webp", cut: true, sample: true, wall: "#8fb4cf", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short sleeves and a round neck.", words: "tshirt top yellow" },
  { id: "tee-berry", name: "Berry T-shirt", in: "tees", photo: "kind-tee-berry.webp", cut: true, sample: true, wall: "#ffa27f", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Short sleeves and a round neck.", words: "tshirt top purple" },
  { id: "polo-navy", name: "Navy polo", in: "polos", photo: "kind-polo-navy.webp", cut: true, sample: true, wall: "#e9dcc0", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Three-button polo with a soft collar.", words: "shirt blue" },
  { id: "polo-green", name: "Green polo", in: "polos", photo: "kind-polo-green.webp", cut: true, sample: true, wall: "#f2b32c", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Three-button polo with a soft collar.", words: "shirt" },
  { id: "polo-red", name: "Red polo", in: "polos", photo: "kind-polo-red.webp", cut: true, sample: true, wall: "#b5dcc4", draw: "jacket", sizes: ALL_SIZES, price: null, note: "Three-button polo with a soft collar.", words: "shirt" },
  { id: "jeans-blue", name: "Classic blue jeans", in: "jeans", photo: "kind-jeans.webp", cut: true, sample: true, wall: "#f5b38a", draw: "jacket", sizes: JEAN_SIZES, price: null, note: "Mid-blue straight jeans with contrast stitching.", words: "denim trousers" },
  { id: "jeans-black", name: "Black jeans", in: "jeans", photo: "kind-jeans-black.webp", cut: true, sample: true, wall: "#b5dcc4", draw: "jacket", sizes: JEAN_SIZES, price: null, note: "Black straight jeans with grey stitching.", words: "denim trousers" },
  { id: "jeans-light", name: "Light wash jeans", in: "jeans", photo: "kind-jeans-light.webp", cut: true, sample: true, wall: "#e8574a", draw: "jacket", sizes: JEAN_SIZES, price: null, note: "Pale blue straight jeans with contrast stitching.", words: "denim trousers" },
  { id: "plain-white", name: "Plain white sneaker", in: "sneakers", photo: "kind-sneaker-white.webp", cut: true, sample: true, wall: "#f58a3c", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "All-white low-top with a flat sole.", words: "shoes trainers" },
  { id: "plain-black", name: "Plain black runner", in: "sneakers", photo: "kind-sneaker-black.webp", cut: true, sample: true, wall: "#b5dcc4", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Black runner with a pale sole.", words: "shoes trainers" },
  { id: "red-hightop", name: "Red high-top", in: "sneakers", photo: "kind-sneaker-red.webp", cut: true, sample: true, wall: "#9fc3dc", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Red ankle-high sneaker with a chunky sole.", words: "shoes trainers" },
  { id: "plain-grey", name: "Grey chunky sneaker", in: "sneakers", photo: "kind-sneaker-grey.webp", cut: true, sample: true, wall: "#f2c94c", draw: "sneaker", sizes: SHOE_SIZES, price: null, note: "Soft grey low-top with a thick sole.", words: "shoes trainers" },
  { id: "backpack-teal", name: "Teal backpack", in: "bags", photo: "kind-backpack.webp", cut: true, sample: true, wall: "#ffa27f", draw: "bag", sizes: [], price: null, note: "Two zips, a front pocket and padded straps.", words: "school bag" },
  { id: "backpack-black", name: "Black backpack", in: "bags", photo: "kind-backpack-black.webp", cut: true, sample: true, wall: "#c3b2ea", draw: "bag", sizes: [], price: null, note: "Two zips, a front pocket and padded straps.", words: "school bag" },
  { id: "cap-navy", name: "Plain navy cap", in: "caps", photo: "kind-cap-navy.webp", cut: true, sample: true, wall: "#f0a9b8", draw: "cap", sizes: [], price: null, note: "Curved-brim cap with stitched panels.", words: "hat baseball" },
  { id: "cap-cream", name: "Plain cream cap", in: "caps", photo: "kind-cap-cream.webp", cut: true, sample: true, wall: "#c2361e", draw: "cap", sizes: [], price: null, note: "Curved-brim cap with stitched panels.", words: "hat baseball" },

  /* Your own pieces, shown with drawings for now. When you have the real photo,
     put it in images/, change "photo" to its name, and delete "cut" and "drawn". */
  { id: "denim-jacket", wall: "#f5b38a", name: "Vintage denim jacket", in: "thrift", also: ["jackets"], photo: "art-denim.webp", cut: true, drawn: true, draw: "jacket", sizes: ALL_SIZES, price: null, words: "jeans coat" },
  { id: "classic-hoodie", wall: "#f2b32c", name: "Classic black hoodie", in: "hoodies", photo: "art-hoodie-black.webp", cut: true, drawn: true, draw: "hoodie", sizes: ALL_SIZES, price: null },
  { id: "street-hoodie", wall: "#e98a78", name: "Oversized street hoodie", in: "hoodies", photo: "art-hoodie-street.webp", cut: true, drawn: true, draw: "hoodie", sizes: ALL_SIZES, price: null },
  { id: "grey-hoodie", wall: "#b9a4e0", name: "Minimalist grey hoodie", in: "hoodies", photo: "art-hoodie-grey.webp", cut: true, drawn: true, draw: "hoodie", sizes: ALL_SIZES, price: null },
  { id: "leather-bag", wall: "#8fb4cf", name: "Leather handbag", in: "bags", photo: "art-bag-leather.webp", cut: true, drawn: true, draw: "purse", sizes: [], price: null },
  { id: "croc-purse", wall: "#f0a9b8", name: "Croc skin purse", in: "bags", photo: "art-bag-croc.webp", cut: true, drawn: true, draw: "purse", sizes: [], price: null },
  { id: "gold-specs", wall: "#b5dcc4", name: "Gold rimmed spectacles", in: "spectacles", photo: "art-specs-gold.webp", cut: true, drawn: true, draw: "glasses", sizes: [], price: null, words: "glasses" },
  { id: "clear-specs", wall: "#d8341f", name: "Clear frame vintage glasses", in: "spectacles", photo: "art-specs-clear.webp", cut: true, drawn: true, draw: "glasses", sizes: [], price: null },
  { id: "pearl-necklace", wall: "#7a1650", name: "Vintage pearl necklace", in: "jewellery", photo: "art-pearls.webp", cut: true, drawn: true, draw: "necklace", sizes: [], price: null, words: "jewelry jewelries" },
  { id: "gold-bracelet", wall: "#1f5a43", name: "Gold chain bracelet", in: "jewellery", photo: "art-bracelet.webp", cut: true, drawn: true, draw: "bracelet", sizes: [], price: null, words: "jewelry jewelries" },
  { id: "striped-socks", wall: "#9fd0e6", name: "Striped designer socks", in: "socks", photo: "art-socks-striped.webp", cut: true, drawn: true, draw: "socks", sizes: [], price: null },
  { id: "white-socks", wall: "#f58a3c", name: "Classic white logo socks", in: "socks", photo: "art-socks-white.webp", cut: true, drawn: true, draw: "socks", sizes: [], price: null },
  { id: "ny-cap", wall: "#f2c94c", name: "Black NY cap", in: "caps", photo: "art-cap-ny.webp", cut: true, drawn: true, draw: "cap", sizes: [], price: null, words: "hat baseball" },
  { id: "washed-cap", wall: "#9fc3dc", name: "Vintage washed cap", in: "caps", photo: "art-cap-washed.webp", cut: true, drawn: true, draw: "cap", sizes: [], price: null, words: "hat baseball" }
];
