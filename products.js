const SHEET_ID = "13B_l4WkdnX5JdQAZlpN60td1UmXM8tZVvnMj-1YGHmU";
const PRODUCTS_CSV = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Products`;
const VARIANTS_CSV = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Variants`;

let products = [];

function getStars(rating){
  rating = parseFloat(rating) || 0;
  let stars = "";
  for(let i = 1; i <= 5; i++){
    if(rating >= i) stars += "★";
    else if(rating >= i - 0.5) stars += "★";
    else stars += "☆";
  }
  return stars;
}

async function fetchCSV(url){
  const res = await fetch(url);
  const text = await res.text();
  const lines = text.split("\n").slice(1).filter(r => r.trim() !== "");
  return lines.map(row => 
    row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.replace(/^"|"$/g,"").trim())
  );
}

async function loadProducts(){
  try{
    const prodRows = await fetchCSV(PRODUCTS_CSV);
    const varRows = await fetchCSV(VARIANTS_CSV);

    products = prodRows.map(p => {
      const id = Number(p[0]);
      const myVariants = varRows.filter(v => Number(v[0]) === id).map(v => ({
        variant: v[1],
        sizes: v[2] ? v[2].split("|").map(s => s.trim()).filter(Boolean) : ["Free Size"],
        imgs: v[3] ? v[3].split("|").map(u => u.trim()).filter(Boolean) : []
      }));
      return {
        id: id,
        name: p[1] || "",
        cat: p[2] || "",
        price: Number(p[3]) || 0,
        old: Number(p[4]) || 0,
        rating: p[5] || "",
        desc: p[6] || "",
        variantLabel: p[7] || "",
        sizeLabel: p[8] || "Size",
        variants: myVariants
      };
    });

    console.log("Loaded:", products);
    renderProducts(products);
  }catch(e){
    console.log("Sheet Error:", e);
  }
}

loadProducts();