const SHEET_ID = "13B_l4WkdnX5JdQAZlpN60td1UmXM8tZVvnMj-1YGHmU";
const PRODUCTS_CSV = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Products`;
const VARIANTS_CSV = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Variants`;

let products = [];

async function fetchCSV(url){
  const res = await fetch(url);
  const text = await res.text();
  const lines = text.split("\n").slice(1).filter(r => r.trim() !== "");
  return lines.map(row => 
    row.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.replace(/^"|"$/g,"").trim())
  );
}

async function loadProducts(){
  const prodRows = await fetchCSV(PRODUCTS_CSV);
  const varRows = await fetchCSV(VARIANTS_CSV);

  products = prodRows.map(p => {
    const id = Number(p[0]);
    const myVariants = varRows.filter(v => Number(v[0]) === id).map(v => ({
      variant: v[1],
      sizes: v[2] ? v[2].split("|").map(s => s.trim()).filter(Boolean) : [],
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
      variants: myVariants
    };
  });

  console.log("Loaded:", products);
  renderProducts(products);
}

loadProducts();