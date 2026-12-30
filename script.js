// 商品資料：名稱、規格與價格依使用者提供的商品清單建立。
const products = {
    p01: { name: "龍眼蜜", spec: "700g｜玻璃瓶", price: 700, image: "img/龍眼蜜 玻璃瓶.png" },
    p02: { name: "龍眼蜜", spec: "250g｜軟式擠壓瓶", price: 280, image: "img/龍眼蜜 塑膠瓶.png" },
    p03: { name: "龍眼蜜", spec: "50g｜小寶石瓶", price: 90, image: "img/龍眼蜜 小寶石罐.png" },
    p04: { name: "荔枝蜜", spec: "700g｜玻璃瓶", price: 700, image: "img/荔枝蜜 玻璃瓶700g.png" },
    p05: { name: "荔枝蜜", spec: "250g｜軟式擠壓瓶", price: 260, image: "img/荔枝蜜 塑膠瓶250g.png" },
    p06: { name: "荔枝蜜", spec: "50g｜小寶石瓶", price: 80, image: "img/荔枝蜜 小寶石罐50g.png" },
    p07: { name: "百花蜜", spec: "700g｜玻璃瓶", price: 700, image: "img/百花蜜 玻璃瓶700g.png" },
    p08: { name: "百花蜜", spec: "250g｜軟式擠壓瓶", price: 260, image: "img/百花蜜 塑膠瓶250g.png" },
    p09: { name: "百花蜜", spec: "50g｜小寶石瓶", price: 80, image: "img/百花蜜 小寶石罐50g.png" },
    p10: { name: "蜂蜜便利包攜行盒", spec: "20g × 10入／盒｜隨身包裝盒", price: 300, image: "img/蜂蜜便利包攜行盒.png" },
    p11: { name: "蜂蜜便利包伴手禮盒", spec: "20g × 12入／盒｜禮盒", price: 390, image: "img/蜂蜜便利包伴手禮盒.png" },
    p12: { name: "花粉便利包攜行盒", spec: "3g × 10入／盒｜隨身包裝盒", price: 200, image: "img/花粉便利包攜行盒.png" },
    p13: { name: "蜂王乳", spec: "500g｜罐", price: 1500, image: "img/蜂王乳500g.png" }
};

const money = value => "NT$" + value.toLocaleString("zh-TW");
let cart = {};
try { cart = JSON.parse(localStorage.getItem("greenBeeCart") || "{}"); } catch (error) { cart = {}; }

const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const checkoutModal = document.getElementById("checkoutModal");
const toast = document.getElementById("toast");
let toastTimer;

function saveCart() {
    try { localStorage.setItem("greenBeeCart", JSON.stringify(cart)); } catch (error) { }
}
function cartQuantity() {
    return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}
function cartAmount() {
    return Object.entries(cart).reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
}
function renderCart() {
    const count = cartQuantity();
    document.getElementById("cartCount").textContent = count;
    document.getElementById("drawerCount").textContent = `(${count})`;
    document.getElementById("cartTotal").textContent = money(cartAmount());
    const holder = document.getElementById("cartItems");
    const entries = Object.entries(cart).filter(([id, quantity]) => products[id] && quantity > 0);
    if (!entries.length) {
        holder.innerHTML = '<div class="empty-cart">購物車目前是空的。<br>挑選喜歡的蜂產品吧！</div>';
        return;
    }
    holder.innerHTML = entries.map(([id, quantity]) => {
        const product = products[id];
        return `<div class="cart-row">
          <img src="${product.image}" alt="${product.name}">
          <div><h4>${product.name}</h4><p>${product.spec}</p><strong>${money(product.price)}</strong>
            <div class="qty-control"><button type="button" data-action="minus" data-id="${id}" aria-label="減少數量">−</button><span>${quantity}</span><button type="button" data-action="plus" data-id="${id}" aria-label="增加數量">＋</button></div>
          </div>
          <button class="remove-item" type="button" data-action="remove" data-id="${id}">刪除</button>
        </div>`;
    }).join("");
}
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function addToCart(id) {
    if (!products[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    renderCart();
    showToast(`已加入「${products[id].name}」`);
}
function openCart() {
    cartDrawer.classList.add("open");
    overlay.classList.add("show");
    document.body.classList.add("locked");
}
function closeCart() {
    cartDrawer.classList.remove("open");
    overlay.classList.remove("show");
    document.body.classList.remove("locked");
}
document.getElementById("productGrid").addEventListener("click", event => {
    const button = event.target.closest(".add-btn");
    if (button) addToCart(button.dataset.id);
});
document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", () => {
    closeCart();
    checkoutModal.classList.remove("show");
    document.body.classList.remove("locked");
});
document.getElementById("cartItems").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const { id, action } = button.dataset;
    if (action === "plus") cart[id] = (cart[id] || 0) + 1;
    if (action === "minus") cart[id] = Math.max(0, (cart[id] || 0) - 1);
    if (action === "remove" || cart[id] === 0) delete cart[id];
    saveCart();
    renderCart();
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cartQuantity() === 0) {
        showToast("購物車目前沒有商品");
        return;
    }
    const summary = Object.entries(cart).filter(([id, qty]) => products[id] && qty > 0)
        .map(([id, qty]) => `${products[id].name}（${products[id].spec}）× ${qty}`).join("<br>");
    document.getElementById("checkoutSummary").innerHTML = `${summary}<br><strong style="display:block;color:var(--ink);margin-top:12px">總金額：${money(cartAmount())}</strong>`;
    closeCart();
    checkoutModal.classList.add("show");
    overlay.classList.add("show");
    document.body.classList.add("locked");
});
function closeCheckout() {
    checkoutModal.classList.remove("show");
    overlay.classList.remove("show");
    document.body.classList.remove("locked");
}
document.getElementById("closeCheckout").addEventListener("click", closeCheckout);
document.getElementById("checkoutForm").addEventListener("submit", event => {
    event.preventDefault();
    document.getElementById("checkoutSuccess").classList.add("show");
    event.target.querySelector("button[type=submit]").disabled = true;
    event.target.querySelector("button[type=submit]").textContent = "資料已送出";
    cart = {};
    saveCart();
    renderCart();
});

// 商品分類篩選
document.getElementById("productFilters").addEventListener("click", event => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    document.querySelectorAll(".filter-btn").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.querySelectorAll(".product-card").forEach(card => {
        card.style.display = filter === "all" || card.dataset.category === filter ? "" : "none";
    });
});

// 品牌故事左右輪播
const stories = [
    {
        title: "從一顆創業的種子，<br>走進蜜蜂的世界。",
        text: "每一個農場的誕生，都有一段屬於自己的故事。綠碧農場的故事，始於一個對土地的感觸，以及一份想要創造不同生活價值的初心。",
        text2: "我並非農家子弟，也沒有農業相關科系的背景。年輕時從軍校畢業，投入軍旅生涯多年，歷經不同職務的歷練，培養出紀律、管理與執行能力。退伍後轉入金融業，接觸不同領域的人與事，也從許多創業者身上，看見了為理想努力、克服困難的勇氣。 直到有一天，想起老家那片荒廢已久的祖傳農地，心中不禁感嘆，土地若只是閒置，實在可惜；祖輩留下來的資源，如果沒有人願意接續，也將逐漸失去原有的價值。於是，一個從農創業的念頭，慢慢在心中萌芽。 沒有農業背景，就從學習開始；沒有經驗，就從實作中累積。",
        text3: "在家人的支持下，我選擇投入養蜂產業，從蜜蜂的習性、蜂群管理、蜂王培育，到蜂產品生產，一步一步摸索，逐漸走進這個充滿生命力，卻也充滿挑戰的世界。",
        main: "img/品牌故事主圖.JPG",
        accent: "img/品牌故事副圖.JPG"
    },
    {
        title: "一路跌撞，<br>才更懂得珍惜自然。",
        text: "養蜂，並不是想像中那麼簡單。",
        text2: "創業初期，從事農業除了技術，還必須面對氣候、環境、病蟲害及市場等各種不可預期的挑戰。那些看似平凡的農場日常，背後其實累積了許多金錢、時間，以及無法言喻的挫折。",
        text3: "每一次的失敗，都讓我更加理解農業的專業與不易；每一次重新站起來，也讓我更加確定，唯有持續學習、尊重自然，才能真正走出一條屬於自己的農業道路。因為相信，所以堅持；因為堅持，所以有了今天的綠碧農場。",
        main: "img/品牌故事主圖2.JPG",
        accent: "img/品牌故事副圖2.JPG"
    },
    {
        title: "Green and Bee：<br>讓綠意與生命共生。",
        text: "「綠碧農場」的英文品牌名稱為 Green and Bee。Green，代表綠色、自然、環保與永續；Bee，代表蜜蜂，也是我們農場最重要的生命夥伴。而中文名稱中的「碧」，除了象徵碧綠的山林、清澈的自然環境，也蘊含著 Bee 的諧音巧思。",
        text2: "我們相信，蜜蜂不只是生產蜂蜜的昆蟲，更是自然生態中不可或缺的重要角色。蜜蜂需要健康的環境，才能安心採集花蜜、繁衍族群；農作物需要蜜蜂授粉，才能孕育果實；而人們所享用的許多農產品，也與蜜蜂的辛勤工作息息相關。因此，我們始終相信：好的蜂蜜，始於好的環境；好的農產品，來自對土地的尊重。",
        main: "img/品牌故事主圖3.JPG",
        accent: "img/品牌故事副圖3.JPG"
    },
    {
        title: "以蜜蜂為核心，<br>打造自然共生的農場。",
        text: "目前的綠碧農場，以養蜂及蜂產品生產為主要經營項目，並提供瓜果農作授粉服務。",
        text2: "在約1.7甲的林地裡，我們盡可能保留原有的自然環境，讓蜜蜂在林間活動，也讓雞、鴨、鵝、羊等動物與各種植物共同構成豐富的農場景觀。由於養蜂需要良好的生態條件，農場內的農作物堅持不使用農藥及除草劑，以友善耕作的方式管理土地，盡可能降低人為干擾，維護蜜蜂及其他生物的生存環境。",
        text3: "我們希望呈現的，不是一座只有農產品的農場，而是一個能夠讓植物、動物、蜜蜂與人類彼此共存的自然生態空間。",
        main: "img/品牌故事主圖4.JPG",
        accent: "img/品牌故事副圖4.JPG"
    },
    {
        title: "從一滴蜂蜜，<br>傳遞對健康的堅持。",
        text: "綠碧農場目前生產與提供的產品，包含天然蜂蜜、蜂花粉、蜂王乳及蜂蠟等蜂產品。",
        text2: "每一項產品的背後，都有蜜蜂與自然環境共同孕育的成果。我們堅持自有蜂場、自產自銷，重視產品來源與生產過程，不以人工摻偽或不必要的添加來換取銷售利益。在競爭激烈的蜂蜜市場裡，我們深知消費者對於天然蜂蜜的認識有限，也理解市場上產品品質參差不齊所帶來的信任問題。",
        text3: "因此，比起一味追求低價競爭，我們更希望透過透明的生產資訊、真實的養蜂紀錄及持續的產品品質管理，讓消費者知道自己吃進去的是什麼，也了解每一滴蜂蜜從何而來。",
        main: "img/品牌故事主圖5.JPG",
        accent: "img/品牌故事副圖5.JPG"
    }
];
let storyIndex = 0;
function renderStory() {
    const story = stories[storyIndex];
    document.getElementById("aboutTitle").innerHTML = story.title;
    document.getElementById("aboutText").textContent = story.text;
    document.getElementById("aboutText2").textContent = story.text2;
    document.getElementById("aboutText3").textContent = story.text3 || "";
    document.getElementById("aboutMainImage").src = story.main;
    document.getElementById("aboutAccentImage").src = story.accent;
    document.getElementById("aboutIndex").textContent = `${String(storyIndex + 1).padStart(2, "0")} / ${String(stories.length).padStart(2, "0")}`;
    document.getElementById("aboutProgress").style.width = `${((storyIndex + 1) / stories.length) * 100}%`;
}
document.getElementById("aboutPrev").addEventListener("click", () => {
    storyIndex = (storyIndex - 1 + stories.length) % stories.length;
    renderStory();
});
document.getElementById("aboutNext").addEventListener("click", () => {
    storyIndex = (storyIndex + 1) % stories.length;
    renderStory();
});

// FAQ 手風琴展開／收合
document.querySelectorAll(".faq-question").forEach(button => {
    button.addEventListener("click", () => {
        const item = button.closest(".faq-item");
        const answer = item.querySelector(".faq-answer");
        const isOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item").forEach(other => {
            other.classList.remove("open");
            other.querySelector(".faq-answer").style.maxHeight = null;
            other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
            item.classList.add("open");
            answer.style.maxHeight = answer.scrollHeight + "px";
            button.setAttribute("aria-expanded", "true");
        }
    });
});

// 聯絡表單：純前端示範，正式使用需設定表單後端或第三方服務。
document.getElementById("contactForm").addEventListener("submit", event => {
    event.preventDefault();
    document.getElementById("contactSuccess").classList.add("show");
    event.target.reset();
});

// 手機版導覽
const mobileNav = document.getElementById("mobileNav");
document.getElementById("menuToggle").addEventListener("click", () => mobileNav.classList.toggle("open"));
mobileNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => mobileNav.classList.remove("open")));

// 點擊背景或按下 Escape 關閉彈窗
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCart();
        closeCheckout();
        mobileNav.classList.remove("open");
    }
});

document.getElementById("year").textContent = new Date().getFullYear();
renderCart();

// 蜂蜜罐取代滑鼠箭頭
document.addEventListener('DOMContentLoaded', function () {

    const honeyCursor = document.querySelector('.honey-cursor');

    if (!honeyCursor) return;

    document.addEventListener('mousemove', function (e) {
        honeyCursor.style.left = e.clientX + 'px';
        honeyCursor.style.top = e.clientY + 'px';
    });

});