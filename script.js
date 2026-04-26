const categories = [
  { id: 'all', label: '全部推荐' },
  { id: 'bucket', label: '全家桶' },
  { id: 'burger', label: '汉堡' },
  { id: 'snack', label: '小食' },
  { id: 'drink', label: '饮品' },
  { id: 'dessert', label: '甜品' },
];

const products = [
  {
    id: 'p1',
    name: '疯狂星期四双人桶',
    category: 'bucket',
    description: '原味鸡 4 块 + 香辣鸡腿堡 2 个 + 中薯 1 份 + 可乐 2 杯。',
    price: 69,
    eta: '约 22 分钟',
    badge: '本周爆款',
    stock: 12,
  },
  {
    id: 'p2',
    name: '吮指原味鸡欢乐桶',
    category: 'bucket',
    description: '更适合多人分享的经典桶装组合，酥脆多汁，适合晚餐局。',
    price: 89,
    eta: '约 28 分钟',
    badge: '多人分享',
    stock: 8,
  },
  {
    id: 'p3',
    name: '香辣鸡腿堡经典餐',
    category: 'burger',
    description: '招牌香辣鸡腿堡搭配薯条与中杯可乐，单人高效率选择。',
    price: 39,
    eta: '约 19 分钟',
    badge: '午餐优选',
    stock: 18,
  },
  {
    id: 'p4',
    name: '新奥尔良鸡腿堡脆薯餐',
    category: 'burger',
    description: '甜辣平衡的鸡腿堡组合，口味更轻盈，适合下午茶加餐。',
    price: 36,
    eta: '约 20 分钟',
    badge: '新品推荐',
    stock: 15,
  },
  {
    id: 'p5',
    name: '黄金鸡块分享盒',
    category: 'snack',
    description: '10 块鸡块配双拼蘸酱，适合搭配主餐或单点追剧。',
    price: 22,
    eta: '约 16 分钟',
    badge: '追剧小食',
    stock: 9,
  },
  {
    id: 'p6',
    name: '葡式蛋挞双拼',
    category: 'dessert',
    description: '经典葡式蛋挞 2 只，层次酥香，餐后甜口补足幸福感。',
    price: 14,
    eta: '约 15 分钟',
    badge: '门店热卖',
    stock: 5,
  },
  {
    id: 'p7',
    name: '冰镇百事可乐',
    category: 'drink',
    description: '标准冰饮补充，搭配炸鸡更过瘾，支持加冰。',
    price: 9,
    eta: '约 12 分钟',
    badge: '冰爽必点',
    stock: 0,
  },
];

const menuList = document.querySelector('#menuList');
const categoryTabs = document.querySelector('#categoryTabs');
const loadingState = document.querySelector('#loadingState');
const errorState = document.querySelector('#errorState');
const emptyState = document.querySelector('#emptyState');
const refreshButton = document.querySelector('#refreshButton');
const retryButton = document.querySelector('#retryButton');
const couponButton = document.querySelector('#couponButton');
const cartSummary = document.querySelector('#cartSummary');
const checkoutButton = document.querySelector('#checkoutButton');
const toast = document.querySelector('#toast');
const phoneScreen = document.querySelector('.phone-screen');
const experienceTabs = Array.from(document.querySelectorAll('[data-experience-tab]'));
const experiencePanels = Array.from(document.querySelectorAll('[data-experience-panel]'));
const daypartTabs = Array.from(document.querySelectorAll('[data-daypart-tab]'));
const mcdCartSummary = document.querySelector('#mcdCartSummary');
const mcdCheckoutButton = document.querySelector('#mcdCheckoutButton');

const state = {
  activeCategory: 'all',
  quantities: Object.fromEntries(products.map((product) => [product.id, 0])),
  couponCollected: false,
  activeExperience: 'kfc',
  mcdCart: {
    count: 0,
    total: 0,
  },
};

let toastTimer = null;

function getQueryState() {
  const params = new URLSearchParams(window.location.search);
  return params.get('demo');
}

function setPanelVisibility({ loading = false, error = false, empty = false, menu = false }) {
  loadingState.classList.toggle('is-hidden', !loading);
  errorState.classList.toggle('is-hidden', !error);
  emptyState.classList.toggle('is-hidden', !empty);
  menuList.classList.toggle('is-hidden', !menu);
}

function setActiveExperience(experience) {
  state.activeExperience = experience;
  phoneScreen.classList.toggle('is-mcd-active', experience === 'mcd');

  experienceTabs.forEach((tab) => {
    const isActive = tab.dataset.experienceTab === experience;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
    tab.tabIndex = isActive ? 0 : -1;
  });

  experiencePanels.forEach((panel) => {
    const isActive = panel.dataset.experiencePanel === experience;
    panel.classList.toggle('is-active', isActive);
    panel.hidden = !isActive;
  });
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 1800);
}

function renderTabs() {
  categoryTabs.innerHTML = categories
    .map(
      (category) => `
        <button
          class="category-tab ${category.id === state.activeCategory ? 'is-active' : ''}"
          type="button"
          role="tab"
          aria-selected="${category.id === state.activeCategory}"
          data-category="${category.id}"
        >
          ${category.label}
        </button>
      `,
    )
    .join('');
}

function getVisibleProducts() {
  if (state.activeCategory === 'all') {
    return products;
  }

  return products.filter((product) => product.category === state.activeCategory);
}

function renderMenu() {
  const visibleProducts = getVisibleProducts();

  if (visibleProducts.length === 0) {
    setPanelVisibility({ empty: true });
    return;
  }

  menuList.innerHTML = visibleProducts
    .map((product) => {
      const quantity = state.quantities[product.id];
      const soldOut = product.stock === 0;

      return `
        <article class="menu-card">
          <div class="menu-card__top">
            <div class="menu-card__media" aria-hidden="true"></div>
            <div>
              <p class="section-label">${product.badge}</p>
              <h4>${product.name}</h4>
              <p class="menu-card__description">${product.description}</p>
              <div class="menu-card__meta">
                <span>${product.eta}</span>
                <span>${soldOut ? '今日售罄' : `余量 ${product.stock} 份`}</span>
              </div>
            </div>
          </div>

          <div class="menu-card__footer">
            <div>
              <strong class="menu-price">¥${product.price}<small>/ 份</small></strong>
            </div>

            <div class="stepper" aria-label="${product.name} 数量调节">
              <button type="button" data-action="decrease" data-product-id="${product.id}" ${quantity === 0 ? 'disabled' : ''}>−</button>
              <output>${quantity}</output>
              <button type="button" data-action="increase" data-product-id="${product.id}" ${soldOut || quantity >= product.stock ? 'disabled' : ''}>+</button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  setPanelVisibility({ menu: true });
}

function updateCart() {
  const totalItems = products.reduce((sum, product) => sum + state.quantities[product.id], 0);
  const totalPrice = products.reduce((sum, product) => sum + state.quantities[product.id] * product.price, 0);
  const couponDiscount = state.couponCollected && totalPrice >= 59 ? 12 : 0;
  const finalPrice = Math.max(totalPrice - couponDiscount, 0);

  cartSummary.textContent = `${totalItems} 件 · ¥${finalPrice}`;
  checkoutButton.disabled = totalItems === 0;

  if (totalItems > 0) {
    checkoutButton.textContent = couponDiscount > 0 ? `去结算 · 已省 ¥${couponDiscount}` : '去结算';
  } else {
    checkoutButton.textContent = '去结算';
  }
}

function updateMcdCart() {
  mcdCartSummary.textContent = `${state.mcdCart.count} 件 · ¥${state.mcdCart.total}`;
  mcdCheckoutButton.disabled = state.mcdCart.count === 0;
}

function syncMenu({ forceError = false } = {}) {
  setPanelVisibility({ loading: true });

  window.setTimeout(() => {
    if (forceError) {
      setPanelVisibility({ error: true });
      return;
    }

    renderMenu();
    updateCart();
  }, 650);
}

function handleTabClick(event) {
  const target = event.target.closest('[data-category]');

  if (!target) {
    return;
  }

  state.activeCategory = target.dataset.category;
  renderTabs();
  renderMenu();
  updateCart();
}

function handleStepperClick(event) {
  const button = event.target.closest('[data-action]');

  if (!button) {
    return;
  }

  const { action, productId } = button.dataset;
  const product = products.find((item) => item.id === productId);

  if (!product) {
    return;
  }

  const currentValue = state.quantities[productId];

  if (action === 'increase' && currentValue < product.stock) {
    state.quantities[productId] += 1;
  }

  if (action === 'decrease' && currentValue > 0) {
    state.quantities[productId] -= 1;
  }

  renderMenu();
  updateCart();
}

function handleExperienceTabClick(event) {
  const tab = event.target.closest('[data-experience-tab]');

  if (!tab) {
    return;
  }

  setActiveExperience(tab.dataset.experienceTab);
}

function handleExperienceTabKeydown(event) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    return;
  }

  event.preventDefault();

  const currentIndex = experienceTabs.findIndex((tab) => tab.dataset.experienceTab === state.activeExperience);
  const lastIndex = experienceTabs.length - 1;
  let nextIndex = currentIndex;

  if (event.key === 'ArrowRight') {
    nextIndex = currentIndex === lastIndex ? 0 : currentIndex + 1;
  }

  if (event.key === 'ArrowLeft') {
    nextIndex = currentIndex === 0 ? lastIndex : currentIndex - 1;
  }

  if (event.key === 'Home') {
    nextIndex = 0;
  }

  if (event.key === 'End') {
    nextIndex = lastIndex;
  }

  const nextTab = experienceTabs[nextIndex];
  setActiveExperience(nextTab.dataset.experienceTab);
  nextTab.focus();
}

function handleDaypartClick(event) {
  const tab = event.target.closest('[data-daypart-tab]');

  if (!tab) {
    return;
  }

  daypartTabs.forEach((item) => {
    const isActive = item === tab;
    item.classList.toggle('is-active', isActive);
    item.setAttribute('aria-pressed', String(isActive));
  });

  showToast(tab.dataset.daypartMessage);
}

function handleMcdAddClick(event) {
  const button = event.target.closest('[data-mcd-add]');

  if (!button) {
    return;
  }

  const price = Number(button.dataset.productPrice);
  state.mcdCart.count += 1;
  state.mcdCart.total += price;
  updateMcdCart();
  showToast(`已加入${button.dataset.productName}`);
}

function initActions() {
  document.querySelector('.experience-tabs').addEventListener('click', handleExperienceTabClick);
  document.querySelector('.experience-tabs').addEventListener('keydown', handleExperienceTabKeydown);
  categoryTabs.addEventListener('click', handleTabClick);
  menuList.addEventListener('click', handleStepperClick);
  document.querySelector('#mcd-panel').addEventListener('click', handleDaypartClick);
  document.querySelector('#mcd-panel').addEventListener('click', handleMcdAddClick);

  document.querySelectorAll('[data-toast-message]').forEach((button) => {
    button.addEventListener('click', () => {
      showToast(button.dataset.toastMessage);
    });
  });

  refreshButton.addEventListener('click', () => {
    showToast('菜单已刷新到最新时段');
    syncMenu();
  });

  retryButton.addEventListener('click', () => {
    syncMenu();
  });

  couponButton.addEventListener('click', () => {
    if (state.couponCollected) {
      showToast('优惠券已经在账户中啦');
      return;
    }

    state.couponCollected = true;
    couponButton.textContent = '已领取';
    couponButton.disabled = true;
    updateCart();
    showToast('已领取 ¥12 优惠券');
  });

  checkoutButton.addEventListener('click', () => {
    showToast('演示页暂未接入真实支付流程');
  });

  document.querySelectorAll('[data-scroll-target]').forEach((button) => {
    button.addEventListener('click', () => {
      const targetSelector = button.getAttribute('data-scroll-target');
      const targetElement = document.querySelector(targetSelector);

      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function init() {
  renderTabs();
  initActions();
  updateMcdCart();

  const demoState = getQueryState();

  if (demoState === 'error') {
    syncMenu({ forceError: true });
    return;
  }

  syncMenu();
}

init();
