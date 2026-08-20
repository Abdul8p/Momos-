const img = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const MENU = [
  { id: 1, cat: "momos", name: "Chicken Momos", desc: "Juicy, tender chicken wrapped in a soft steamed dumpling shell.", img: img("1547592180-85f173990554"), popular: true, veg: false },
  { id: 2, cat: "momos", name: "Vegetable Momos", desc: "Deliciously steamed mixed vegetable dumplings.", img: img("1496116218417-1a781b1c416c"), popular: true },
  { id: 3, cat: "momos", name: "Mix Chicken and Vegetable Momos", desc: "The best of both — a delicious blend of chicken and vegetables in every bite.", img: img("1476224203421-9ac39bcb3327"), veg: false }
];

const CATS = [
  { id: "all", name: "All" },
  { id: "momos", name: "Momos" }
];

const GALLERY = [
  { img: img("1563245372-f21724e3856d", 700), cap: "Steamed Momos" },
  { img: img("1496116218417-1a781b1c416c", 700), cap: "Vegetable Momos" },
  { img: img("1547592180-85f173990554", 700), cap: "Chicken Momos" },
  { img: img("1476224203421-9ac39bcb3327", 700), cap: "Mix Chicken & Veggie Momos" },
  { img: img("1563245372-f21724e3856d", 700), cap: "Freshly Steamed" },
  { img: img("1496116218417-1a781b1c416c", 700), cap: "Made Fresh Daily" }
];