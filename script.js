const Url ="https://fakestoreapi.com/products";
let allProducts = [];
let filteredProducts =[];
const productPrPage= 6;
let currentPage=1;
const pagination = document.getElementById("pagination");


const productsContainer = document.querySelector("#products");
const categoriesSelect =document.querySelector("#category")
function displayCategories(){
    const categories= allProducts.map( product => product.category );
    const uniqueCategories = [...new Set(categories)];

    categoriesSelect.innerHTML= `
    <option value="all">All Categories</option>`
    + uniqueCategories.map(category => {
    return `<option value="${category}">${category}</option>`;}).join("");


}

async function fetchProducts () {
    try {
        const response = await fetch(Url);
        
        if (!response.ok){
            throw new Error("something went wrong");
        }
        allProducts = await response.json();
        displayCategories();
        applyFilters();

        console.log(allProducts);
    }catch (error){
        console.log(error);
    }

}
fetchProducts();


function displayProduct(products){
    productsContainer.innerHTML=products.map((product)=>
        `<div class="product-card">

            <img src="${product.image}" alt="${product.title}">

            <h3>${product.title}</h3>

            <p>$${product.price}</p>

            <button class ="view" data-id="${product.id}">View Details </button>

            <button class ="add" data-id="${product.id}">Add to Cart</button>

        </div>`

        
    
).join("")

};
function applyFilters(){
    const search=document.getElementById("search").value.toLowerCase();
    const category = document.getElementById("category").value;
    const min= document.getElementById("min-price").value;
    const max= document.getElementById("max-price").value;

    filteredProducts = allProducts.filter(product => 
        (product.title.toLowerCase().includes(search) )&&
        (category==="all" || product.category===category)&&
        (min===""||product.price >= min)&&
        (max===""||product.price <= max)
    )
    

    const sortValue =sort.value;
    if (sortValue === "price"){
        filteredProducts.sort((a,b) => a.price-b.price)
        
    }else if (sortValue ==="rating"){
        filteredProducts.sort((a,b)=> b.rating.rate-a.rating.rate )

    }else if (sortValue ==="name"){
        filteredProducts.sort((a,b) => a.title.localeCompare(b.title))
    }
    currentPage=1;
    rendering();

}
const applyBtn = document.getElementById("apply-filters");
applyBtn.addEventListener("click",applyFilters);

const sort=document.getElementById("sort");
sort.addEventListener("change",applyFilters);


function rendering(){
    const start=(currentPage-1)*productPrPage;
    const end = start+productPrPage;
    const pageProducts = filteredProducts.slice(start,end);

    displayProduct(pageProducts);

    renderPagination();
};

function renderPagination(){
    console.log("Pagination is running");
    console.log(filteredProducts);
    const numOfPage = Math.ceil(filteredProducts.length/productPrPage);
    let bottons ="";
    bottons += `<button id="previous">Previous
            </button>`;
    for (let i=1 ;i <=numOfPage;i++){
        bottons += `<button class="page-number ${(i==currentPage) ? "active" : ""} " data-page="${i}">${i}
            </button>`;
    }
    bottons += `<button id="next">Next
            </button>`;
    pagination.innerHTML = bottons;

}
function changePage(num){
   const numOfPage = Math.ceil(filteredProducts.length/productPrPage);
   if(num<=numOfPage && num>0){
        currentPage = num;
        rendering();

   }else{
        throw Error("page number error");
   }

}
pagination.addEventListener("click",(event)=>{
    if(event.target.id==="previous"){
        changePage(currentPage-1);
    }else if (event.target.id==="next"){
        changePage(currentPage+1);       
    }else if (event.target.dataset.page){
        changePage(Number(event.target.dataset.page));
    }
})


 
productsContainer.addEventListener("click",(event)=>{
    const id = Number(event.target.dataset.id);
    if(event.target.classList.contains("add")){
        addToCart(id);
    }else if (event.target.classList.contains("view")){
        viewDetails(id);
    }
})
const modal = document.getElementById("modal");
const productDetails = document.getElementById("product-details");
const closeModal = document.getElementById("close-modal");

function viewDetails(id) {

    const product = allProducts.find(p => p.id === id);

    if (!product) return;

    productDetails.innerHTML = `
        <img src="${product.image}" alt="${product.title}">
        <h2>${product.title}</h2>
        <p>Price: $${product.price}</p>
        <p>Category: ${product.category}</p>
        <p>Rating: ${product.rating.rate}</p>
        <p>Description: ${product.description}</p>
    `;

    modal.style.display = "flex";
}
closeModal.addEventListener("click", () => {
    modal.style.display = "none";
});

let cart = [];

const cartItems = document.getElementById("cart-items");
const totalQuantity = document.getElementById("total-quantity");
const totalPrice = document.getElementById("total-price");

function addToCart(id) {

    const product = allProducts.find(p => p.id === id);

    if (!product) return;

    const existingProduct = cart.find(p => p.id === id);

    if (existingProduct) {

        existingProduct.quantity++;

    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            quantity: 1
        });
    }

    renderCart();
}
function renderCart() {
        cartItems.innerHTML = cart.map(product => `
        <li>
            ${product.title}- $${product.price} × ${product.quantity}

            <button class="delete" data-id="${product.id}">
                Delete
            </button>
        </li>
    `).join("");

    calculateTotals();
}
function removeFromCart(id) {

    cart = cart.filter(product => product.id !== id);
    renderCart();
}
cartItems.addEventListener("click", (event) => {

    if (event.target.classList.contains("delete")) {

        const id = Number(event.target.dataset.id);

        removeFromCart(id);
    }
});

function calculateTotals() {

    let quantity = 0;
    let price = 0;
    for (const product of cart) {
        quantity += product.quantity;
        price += product.price * product.quantity;
    }

    totalQuantity.textContent = quantity;

    totalPrice.textContent = price.toFixed(2);
}