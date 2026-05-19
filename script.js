document.addEventListener("DOMContentLoaded", () => {
  // Inject theme glows
  const glow1 = document.createElement("div");
  glow1.className = "cyber-bg-glow-1";
  const glow2 = document.createElement("div");
  glow2.className = "cyber-bg-glow-2";
  document.body.prepend(glow1, glow2);

  // --- Login & Registration Logic ---

  // Login
  const loginForm = document.querySelector("#login-form form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("login-email").value;
      const passwordInput = document.getElementById("login-password").value;
      const errorMsg = document.getElementById("login-error");

      // Check users
      const users = JSON.parse(localStorage.getItem("users")) || {};
      let matchedUserKey = null;
      const lowerInput = emailInput.trim().toLowerCase();

      for (const email in users) {
        const u = users[email];
        const uPrefix = email.split("@")[0].toLowerCase();

        if (email.toLowerCase() === lowerInput) {
          matchedUserKey = email;
          break;
        }
        if (uPrefix === lowerInput) {
          matchedUserKey = email;
          break;
        }
        if (u.name && u.name.toLowerCase() === lowerInput) {
          matchedUserKey = email;
          break;
        }
        if (u.publicId && String(u.publicId) === lowerInput.replace("#", "")) {
          matchedUserKey = email;
          break;
        }
      }

      if (matchedUserKey && users[matchedUserKey].password === passwordInput) {
        // Success
        const uName = users[matchedUserKey].name;
        localStorage.setItem("currentUser", uName);
        localStorage.setItem(`last_login_${uName}`, new Date().toISOString());

        // Sync or generate public ID in users database and localStorage
        let pId = users[matchedUserKey].publicId;
        if (!pId) {
          pId = String(Math.floor(1000 + Math.random() * 9000));
          users[matchedUserKey].publicId = pId;
          localStorage.setItem("users", JSON.stringify(users));
        }
        localStorage.setItem("userPublicId", pId);

        // Save to Session Logs list
        const sessionLogs = JSON.parse(localStorage.getItem(`session_history_${uName}`)) || [];
        sessionLogs.unshift({ type: "Login", time: new Date().toISOString() });
        localStorage.setItem(`session_history_${uName}`, JSON.stringify(sessionLogs.slice(0, 50)));

        localStorage.setItem("isAdminSession", "false"); // Normal users are never admin here
        window.location.href = "dashboard.html";
      } else {
        // Show error
        if (errorMsg) {
          errorMsg.classList.remove("hidden");
        }
      }
    });
  }

  // Register User
  const registerForm = document.querySelector("#register-form form");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("reg-email").value;
      const password = document.getElementById("reg-password").value;
      const confirmPassword = document.getElementById(
        "reg-confirm-password",
      ).value;
      const successMsg = document.getElementById("reg-success");
      const errorMsg = document.getElementById("reg-error");

      if (successMsg) successMsg.classList.add("hidden");
      if (errorMsg) errorMsg.classList.add("hidden");

      if (password !== confirmPassword) {
        if (errorMsg) {
          errorMsg.textContent = "Passwords do not match!";
          errorMsg.classList.remove("hidden");
        }
        return;
      }

      // Save user
      const users = JSON.parse(localStorage.getItem("users")) || {};
      if (users[email]) {
        if (errorMsg) {
          errorMsg.textContent = "Email already registered!";
          errorMsg.classList.remove("hidden");
        }
        return;
      }

      const username = email.split("@")[0];
      const formattedName =
        username.charAt(0).toUpperCase() + username.slice(1);

      const ageInput = document.getElementById("reg-age");
      const dobInput = document.getElementById("reg-dob");
      const gcashInput = document.getElementById("reg-gcash");
      const pId = String(Math.floor(1000 + Math.random() * 9000));

      users[email] = {
        name: formattedName,
        password: password,
        age: ageInput ? ageInput.value : "N/A",
        dob: dobInput ? dobInput.value : "N/A",
        gcash: gcashInput ? gcashInput.value : "N/A",
        isAdmin: false,
        publicId: pId
      };
      localStorage.setItem("users", JSON.stringify(users));

      // Success
      if (successMsg) {
        successMsg.textContent = "Registration Successful! Please login.";
        successMsg.classList.remove("hidden");
      }
      registerForm.reset();

      setTimeout(() => {
        const loginSwitchBtn = document.querySelector(
          '.switch-btn[data-target="login-form"]',
        );
        if (loginSwitchBtn) loginSwitchBtn.click();
      }, 2500);
    });
  }

  // Admin Login
  const adminLoginForm = document.querySelector("#admin-login-form form");
  if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const userInput = document.getElementById("admin-login-user").value;
      const passwordInput = document.getElementById(
        "admin-login-password",
      ).value;
      const errorMsg = document.getElementById("admin-login-error");

      const savedAdminPwd = localStorage.getItem("admin_password") || "algaba";
      if (userInput === "richard" && passwordInput === savedAdminPwd) {
        localStorage.setItem("currentUser", "Admin Richard");
        localStorage.setItem("last_login_Admin Richard", new Date().toISOString());

        // Save to Session Logs list
        const sessionLogs = JSON.parse(localStorage.getItem("session_history_Admin Richard")) || [];
        sessionLogs.unshift({ type: "Login", time: new Date().toISOString() });
        localStorage.setItem("session_history_Admin Richard", JSON.stringify(sessionLogs.slice(0, 50)));

        localStorage.setItem("isAdminSession", "true");
        window.location.href = "dashboard.html";
      } else {
        if (errorMsg) errorMsg.classList.remove("hidden");
      }
    });
  }

  // Form Switcher (Login/Register/Forgot)
  const switchBtns = document.querySelectorAll(".switch-btn");
  switchBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute("data-target");
      document
        .querySelectorAll(".form-container")
        .forEach((form) => form.classList.add("hidden"));
      document.getElementById(targetId).classList.remove("hidden");

      // Change background video based on the form
      const bgVideoSource = document.querySelector('#bg-video source');
      const bgVideo = document.getElementById('bg-video');
      if (bgVideoSource && bgVideo && window.location.pathname.includes('login.html')) {
        const newSrc = targetId === 'admin-login-form' ? 'ai.4.mp4' : 'ai.mp4';
        if (!bgVideoSource.src.endsWith(newSrc)) {
          bgVideoSource.src = newSrc;
          bgVideo.load();
        }
      }
    });
  });

  // --- Dashboard & Inventory Logic ---
  const welcomeMessage = document.getElementById("welcome-message");
  const welcomeText = document.getElementById("welcome-text");
  const isAdminSession = localStorage.getItem("isAdminSession") === "true";

  if (welcomeMessage) {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
      window.location.href = "login.html"; // Protect dashboard
    } else {
      if (welcomeText) {
        welcomeText.textContent = `Welcome, ${currentUser}!`;
      } else {
        welcomeMessage.textContent = `Welcome, ${currentUser}!`;
      }
      // Assign a public Seller ID if the user doesn't have one yet
      if (!isAdminSession && !localStorage.getItem("userPublicId")) {
        localStorage.setItem(
          "userPublicId",
          String(Math.floor(1000 + Math.random() * 9000)),
        );
      }
      if (isAdminSession) {
        document.getElementById("admin-nav-item")?.classList.remove("hidden");
        document.getElementById("admin-users-nav")?.classList.remove("hidden");
        document.getElementById("user-admin-store-nav-item")?.classList.remove("hidden");
        document.getElementById("admin-requests-nav-item")?.classList.add("hidden");
        document.getElementById("market-nav-item")?.classList.add("hidden");

        // Hide sidebar wallet card for admin session
        const sidebarWalletCard = document.getElementById("sidebar-wallet");
        if (sidebarWalletCard) {
          sidebarWalletCard.style.display = "none";
        }

        // Hide dashboard nav item
        const dashboardNavItem = document.querySelector('a[data-view="dashboard-view"]');
        if (dashboardNavItem && dashboardNavItem.parentElement) {
          dashboardNavItem.parentElement.style.display = 'none';
        }

        // Hide My Inventory nav item for admin session
        const userInventoryNavItem = document.querySelector('a[data-view="user-inventory-view"]');
        if (userInventoryNavItem && userInventoryNavItem.parentElement) {
          userInventoryNavItem.parentElement.style.display = 'none';
        }

        // Change background video for admin
        const bgVideoSource = document.querySelector('#bg-video source');
        const bgVideo = document.getElementById('bg-video');
        if (bgVideoSource && bgVideo) {
          bgVideoSource.src = 'ai.4.mp4';
          bgVideo.load();
        }

        // Switch to Admin Logs View by default
        setTimeout(() => {
          const adminLogsNavBtn = document.querySelector('a[data-view="admin-logs-view"]');
          if (adminLogsNavBtn) adminLogsNavBtn.click();
        }, 50);

        // Relabel Add Product to Add to Item Stock for Item Stock management
        const addProdBtn = document.getElementById("add-product-btn");
        if (addProdBtn) {
          addProdBtn.style.display = "inline-flex";
          addProdBtn.innerHTML = "➕ Add to Item Stock";
        }
        const addMktBtn = document.getElementById("add-market-product-btn");
        if (addMktBtn) addMktBtn.style.display = "none";
        // Relabel the Clear button so its purpose is obvious
        const clearBtn = document.getElementById("clear-inventory-btn");
        if (clearBtn) clearBtn.textContent = "Clear Requests";
        // Relabel the inventory section header for admin context
        const invH1 = document.querySelector("#inventory-view header h1");
        if (invH1) {
          invH1.innerHTML = "🏪 Item Stock Management";
          invH1.style.fontSize = "1.5rem";
        }
        const invSub = document.querySelector("#inventory-view header p");
        if (invSub)
          invSub.textContent =
            "Manage catalog stocks, approve user listings, adjust quantities, and control Item Stock availability.";
      } else {
        // Change background video for regular user session
        const bgVideoSource = document.querySelector('#bg-video source');
        const bgVideo = document.getElementById('bg-video');
        if (bgVideoSource && bgVideo) {
          bgVideoSource.src = 'ai.mp4';
          bgVideo.load();
        }
        const addMktBtn = document.getElementById("add-market-product-btn");
        if (addMktBtn) addMktBtn.style.display = "none";

        document.getElementById("user-admin-store-nav-item")?.classList.remove("hidden");
        document.getElementById("admin-requests-nav-item")?.classList.add("hidden");
        document.getElementById("market-nav-item")?.classList.remove("hidden");
      }
    }
  }

  // Logout
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      const currentUser = localStorage.getItem("currentUser");
      if (currentUser) {
        localStorage.setItem(`last_logout_${currentUser}`, new Date().toISOString());

        // Save to Session Logs list
        const sessionLogs = JSON.parse(localStorage.getItem(`session_history_${currentUser}`)) || [];
        sessionLogs.unshift({ type: "Logout", time: new Date().toISOString() });
        localStorage.setItem(`session_history_${currentUser}`, JSON.stringify(sessionLogs.slice(0, 50)));
      }
      localStorage.removeItem("currentUser");
      localStorage.removeItem("isAdminSession");
      window.location.href = "login.html";
    });
  }

  // View Switcher (Dashboard/Profile/Inventory)
  const navLinks = document.querySelectorAll(".nav-btn");
  const viewSections = document.querySelectorAll(".view-section");
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = link.getAttribute("data-view");
      navLinks.forEach((n) => n.classList.remove("active"));
      link.classList.add("active");

      // Render the content FIRST before displaying the section
      // This prevents the "double spawn" or flashing animation glitch
      if (targetId === "dashboard-view") {
        if (typeof window.renderDashboard === "function") window.renderDashboard();
      }
      if (targetId === "inventory-view") {
        renderInventory();
      }
      if (targetId === "user-inventory-view") {
        if (typeof window.renderUserInventory === "function") window.renderUserInventory();
      }
      if (targetId === "market-view") {
        renderMarket();
      }
      if (targetId === "profile-view") {
        renderProfile();
      }
      if (targetId === "admin-users-view") {
        if (typeof window.renderAdminUsers === "function") window.renderAdminUsers();
      }
      if (targetId === "admin-store-view") {
        if (typeof window.renderAdminStore === "function") window.renderAdminStore();
      }

      viewSections.forEach((section) => {
        section.classList.remove("active");
        section.classList.add("hidden");
      });
      
      // Use requestAnimationFrame to ensure DOM is updated before adding animation classes
      requestAnimationFrame(() => {
        document.getElementById(targetId).classList.remove("hidden");
        document.getElementById(targetId).classList.add("active");
      });
    });
  });

  // --- Audit Logging Function ---
  function logActivity(action, itemDetails, customUser = null) {
    let logs = JSON.parse(localStorage.getItem("activityLogs")) || [];
    logs.push({
      date: new Date().toISOString(),
      user: customUser || localStorage.getItem("currentUser") || "Unknown",
      action: action,
      itemName: itemDetails.name || "N/A",
      supplier: itemDetails.supplier || "N/A",
      amountQty: itemDetails.amountQty || "N/A",
    });
    localStorage.setItem("activityLogs", JSON.stringify(logs));
    renderAdminLogs();
  }

  // --- Inventory System Data & Functions ---
  let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

  const randNames = ["Alex", "JohnDoe", "TechLover99", "GamingPC_God", "PCBuilder101", "Mike", "Sarah", "David", "Chris", "Jessica"];

  // Migration: Change 'Admin Richard' to random names
  let migratedAdmin = false;
  inventory.forEach(p => {
    if (p.id < 2000) p.isCatalog = true;
    if (p.owner === "Admin Richard" && p.id < 2000) {
      p.owner = randNames[p.id % randNames.length];
      migratedAdmin = true;
    }
  });
  if (migratedAdmin) {
    localStorage.setItem("inventory", JSON.stringify(inventory));
  }

  // ── Default Product Catalog ──────────────────────────────────────────────
  const DEFAULT_PRODUCTS = [
    // ── CORE COMPONENTS: CPU ──
    {
      name: "Intel Core i3-12100F",
      description:
        "Budget desktop CPU, 4 cores/8 threads, 3.3GHz base, LGA1700 socket",
      category: "CPU",
      costPrice: 90,
      price: 110,
      quantity: 25,
      supplier: "Intel Philippines",
    },
    {
      name: "Intel Core i5-13600K",
      description:
        "Mid-range desktop CPU, 14 cores (6P+8E), 3.5GHz base, LGA1700",
      category: "CPU",
      costPrice: 250,
      price: 290,
      quantity: 20,
      supplier: "Intel Philippines",
    },
    {
      name: "Intel Core i7-13700K",
      description:
        "High-end desktop CPU, 16 cores (8P+8E), 3.4GHz base, LGA1700",
      category: "CPU",
      costPrice: 370,
      price: 420,
      quantity: 15,
      supplier: "Intel Philippines",
    },
    {
      name: "Intel Core i9-13900K",
      description:
        "Flagship desktop CPU, 24 cores (8P+16E), 3.0GHz base, LGA1700",
      category: "CPU",
      costPrice: 520,
      price: 590,
      quantity: 10,
      supplier: "Intel Philippines",
    },
    {
      name: "AMD Ryzen 3 4100",
      description:
        "Budget desktop CPU, 4 cores/8 threads, 3.8GHz base, AM4 socket",
      category: "CPU",
      costPrice: 75,
      price: 95,
      quantity: 25,
      supplier: "AMD Philippines",
    },
    {
      name: "AMD Ryzen 5 5600X",
      description:
        "Mid-range desktop CPU, 6 cores/12 threads, 3.7GHz base, AM4 socket",
      category: "CPU",
      costPrice: 160,
      price: 195,
      quantity: 20,
      supplier: "AMD Philippines",
    },
    {
      name: "AMD Ryzen 7 5800X",
      description:
        "High-end desktop CPU, 8 cores/16 threads, 3.8GHz base, AM4 socket",
      category: "CPU",
      costPrice: 250,
      price: 295,
      quantity: 15,
      supplier: "AMD Philippines",
    },
    {
      name: "AMD Ryzen 9 5900X",
      description:
        "Flagship desktop CPU, 12 cores/24 threads, 3.7GHz base, AM4 socket",
      category: "CPU",
      costPrice: 340,
      price: 390,
      quantity: 10,
      supplier: "AMD Philippines",
    },
    // ── CORE COMPONENTS: Motherboard ──
    {
      name: "ASUS Prime B660M-A",
      description:
        "LGA1700 Micro-ATX motherboard, DDR4 support, PCIe 4.0, M.2 slots",
      category: "Motherboard",
      costPrice: 110,
      price: 135,
      quantity: 15,
      supplier: "ASUS Philippines",
    },
    {
      name: "MSI PRO Z690-A",
      description: "LGA1700 ATX motherboard, DDR4/DDR5 support, PCIe 5.0, WiFi",
      category: "Motherboard",
      costPrice: 180,
      price: 215,
      quantity: 12,
      supplier: "MSI Philippines",
    },
    {
      name: "ASRock B550M Pro4",
      description:
        "AM4 Micro-ATX motherboard, DDR4 support, PCIe 4.0, dual M.2",
      category: "Motherboard",
      costPrice: 95,
      price: 118,
      quantity: 18,
      supplier: "ASRock Philippines",
    },
    {
      name: "Gigabyte B650 AORUS Elite",
      description:
        "AM5 ATX motherboard, DDR5 support, PCIe 5.0, 2.5G LAN, WiFi 6E",
      category: "Motherboard",
      costPrice: 200,
      price: 240,
      quantity: 10,
      supplier: "Gigabyte Philippines",
    },
    {
      name: "ASUS ROG STRIX X670E-F",
      description: "AM5 ATX premium motherboard, DDR5, PCIe 5.0, WiFi 6E, RGB",
      category: "Motherboard",
      costPrice: 320,
      price: 375,
      quantity: 8,
      supplier: "ASUS Philippines",
    },
    {
      name: "MSI MAG B650M Mortar",
      description: "AM5 Micro-ATX motherboard, DDR5, PCIe 5.0, dual M.2, WiFi",
      category: "Motherboard",
      costPrice: 165,
      price: 195,
      quantity: 14,
      supplier: "MSI Philippines",
    },
    // ── CORE COMPONENTS: RAM ──
    {
      name: "Kingston Fury Beast 8GB DDR4",
      description: "8GB DDR4-3200MHz gaming RAM, CL16, plug-and-play XMP",
      category: "RAM",
      costPrice: 22,
      price: 28,
      quantity: 50,
      supplier: "Kingston Philippines",
    },
    {
      name: "Corsair Vengeance 16GB DDR4",
      description: "16GB DDR4-3600MHz gaming RAM, CL18, aluminum heat spreader",
      category: "RAM",
      costPrice: 40,
      price: 50,
      quantity: 45,
      supplier: "Corsair Philippines",
    },
    {
      name: "Corsair Vengeance 32GB DDR4",
      description: "32GB DDR4-3600MHz high-performance RAM, XMP 2.0 support",
      category: "RAM",
      costPrice: 75,
      price: 90,
      quantity: 30,
      supplier: "Corsair Philippines",
    },
    {
      name: "G.Skill Trident Z5 16GB DDR5",
      description: "16GB DDR5-6000MHz ultra-fast gaming RAM, XMP 3.0, RGB",
      category: "RAM",
      costPrice: 85,
      price: 105,
      quantity: 25,
      supplier: "G.Skill Philippines",
    },
    {
      name: "Corsair Dominator 32GB DDR5",
      description: "32GB DDR5-6400MHz premium RAM, CL32, DHX cooling, iCUE RGB",
      category: "RAM",
      costPrice: 140,
      price: 170,
      quantity: 20,
      supplier: "Corsair Philippines",
    },
    {
      name: "Kingston Fury Beast 64GB DDR5",
      description:
        "64GB DDR5-5200MHz workstation RAM, ECC support, for content creators",
      category: "RAM",
      costPrice: 200,
      price: 240,
      quantity: 10,
      supplier: "Kingston Philippines",
    },
    // ── CORE COMPONENTS: GPU ──
    {
      name: "NVIDIA GeForce GTX 1650",
      description:
        "Entry-level GPU, 4GB GDDR6, excellent 1080p gaming, low power",
      category: "GPU",
      costPrice: 145,
      price: 175,
      quantity: 20,
      supplier: "ASUS Philippines",
    },
    {
      name: "NVIDIA GeForce RTX 3060",
      description:
        "Mid-range GPU, 12GB GDDR6, great 1080p and 1440p gaming, DLSS",
      category: "GPU",
      costPrice: 270,
      price: 320,
      quantity: 15,
      supplier: "MSI Philippines",
    },
    {
      name: "NVIDIA GeForce RTX 3070",
      description: "High-end GPU, 8GB GDDR6, top 1440p and capable 4K gaming",
      category: "GPU",
      costPrice: 380,
      price: 450,
      quantity: 12,
      supplier: "Gigabyte Philippines",
    },
    {
      name: "NVIDIA GeForce RTX 4070",
      description: "Latest gen GPU, 12GB GDDR6X, top 1440p performance, DLSS 3",
      category: "GPU",
      costPrice: 520,
      price: 600,
      quantity: 10,
      supplier: "ASUS Philippines",
    },
    {
      name: "NVIDIA GeForce RTX 4090",
      description:
        "Flagship GPU, 24GB GDDR6X, ultimate 4K gaming, AI rendering",
      category: "GPU",
      costPrice: 1400,
      price: 1600,
      quantity: 5,
      supplier: "MSI Philippines",
    },
    {
      name: "AMD Radeon RX 6600",
      description:
        "Mid-range GPU, 8GB GDDR6, excellent 1080p gaming, FSR support",
      category: "GPU",
      costPrice: 220,
      price: 260,
      quantity: 18,
      supplier: "Sapphire Philippines",
    },
    {
      name: "AMD Radeon RX 6700 XT",
      description:
        "High-end GPU, 12GB GDDR6, excellent 1440p gaming, FSR support",
      category: "GPU",
      costPrice: 330,
      price: 390,
      quantity: 12,
      supplier: "XFX Philippines",
    },
    {
      name: "AMD Radeon RX 7900 XTX",
      description:
        "Flagship AMD GPU, 24GB GDDR6, top 4K gaming, DisplayPort 2.1",
      category: "GPU",
      costPrice: 850,
      price: 980,
      quantity: 6,
      supplier: "Sapphire Philippines",
    },
    // ── CORE COMPONENTS: PSU ──
    {
      name: "Corsair CV450 80+ Bronze",
      description: "450W ATX power supply, 80+ Bronze certified, fixed cables",
      category: "PSU",
      costPrice: 45,
      price: 58,
      quantity: 30,
      supplier: "Corsair Philippines",
    },
    {
      name: "EVGA SuperNOVA 600W Bronze",
      description: "600W ATX PSU, 80+ Bronze certified, fully sleeved cables",
      category: "PSU",
      costPrice: 60,
      price: 75,
      quantity: 25,
      supplier: "EVGA Philippines",
    },
    {
      name: "Seasonic Focus GX-750 Gold",
      description:
        "750W ATX PSU, 80+ Gold certified, fully modular, 10yr warranty",
      category: "PSU",
      costPrice: 100,
      price: 125,
      quantity: 20,
      supplier: "Seasonic Philippines",
    },
    {
      name: "Corsair RM850x 80+ Gold",
      description: "850W ATX PSU, 80+ Gold, fully modular, zero RPM fan mode",
      category: "PSU",
      costPrice: 130,
      price: 160,
      quantity: 15,
      supplier: "Corsair Philippines",
    },
    {
      name: "be quiet! Dark Power 1000W",
      description:
        "1000W ATX PSU, 80+ Gold, fully modular, ultra-quiet operation",
      category: "PSU",
      costPrice: 180,
      price: 220,
      quantity: 10,
      supplier: "be quiet! Philippines",
    },
    // ── CORE COMPONENTS: Computer Case ──
    {
      name: "Cooler Master Q300L",
      description:
        "Mini-Tower Micro-ATX case, acrylic side panel, magnetic dust filter",
      category: "Computer Case",
      costPrice: 40,
      price: 52,
      quantity: 25,
      supplier: "Cooler Master Philippines",
    },
    {
      name: "NZXT H510",
      description:
        "Mid-Tower ATX case, tempered glass, integrated cable management bar",
      category: "Computer Case",
      costPrice: 70,
      price: 88,
      quantity: 20,
      supplier: "NZXT Philippines",
    },
    {
      name: "Lian Li PC-O11 Dynamic",
      description:
        "Mid-Tower ATX case, dual chamber, triple tempered glass panels",
      category: "Computer Case",
      costPrice: 120,
      price: 148,
      quantity: 15,
      supplier: "Lian Li Philippines",
    },
    {
      name: "Corsair 5000D Airflow",
      description:
        "Mid-Tower ATX case, high-airflow mesh front, tempered glass side",
      category: "Computer Case",
      costPrice: 130,
      price: 160,
      quantity: 12,
      supplier: "Corsair Philippines",
    },
    {
      name: "Fractal Design Torrent",
      description:
        "Full-Tower ATX case, front mesh, 3x140mm fans included, airflow",
      category: "Computer Case",
      costPrice: 160,
      price: 195,
      quantity: 10,
      supplier: "Fractal Design PH",
    },
    {
      name: "NZXT H510 Elite RGB",
      description:
        "Mid-Tower ATX case, pre-installed RGB fans, dual tempered glass",
      category: "Computer Case",
      costPrice: 155,
      price: 185,
      quantity: 12,
      supplier: "NZXT Philippines",
    },
    // ── STORAGE: SATA SSD ──
    {
      name: "Samsung 870 EVO 250GB",
      description:
        "2.5-inch SATA SSD, 550MB/s read, 520MB/s write, 3D MLC NAND",
      category: "SATA SSD",
      costPrice: 38,
      price: 48,
      quantity: 40,
      supplier: "Samsung Philippines",
    },
    {
      name: "Samsung 870 EVO 500GB",
      description:
        "2.5-inch SATA SSD, 560MB/s read, 530MB/s write, 3D MLC NAND",
      category: "SATA SSD",
      costPrice: 58,
      price: 72,
      quantity: 35,
      supplier: "Samsung Philippines",
    },
    {
      name: "Crucial MX500 1TB",
      description:
        "2.5-inch SATA SSD, 560MB/s read, AES-256 hardware encryption",
      category: "SATA SSD",
      costPrice: 75,
      price: 92,
      quantity: 30,
      supplier: "Crucial Philippines",
    },
    {
      name: "WD Blue 2TB SATA SSD",
      description:
        "2.5-inch SATA SSD, 560MB/s read, for large capacity storage needs",
      category: "SATA SSD",
      costPrice: 130,
      price: 160,
      quantity: 20,
      supplier: "WD Philippines",
    },
    // ── STORAGE: M.2 NVMe SSD ──
    {
      name: "WD Blue SN570 500GB NVMe",
      description:
        "M.2 NVMe PCIe 3.0 SSD, 3500MB/s read, mainstream performance",
      category: "M.2 NVMe SSD",
      costPrice: 45,
      price: 58,
      quantity: 40,
      supplier: "WD Philippines",
    },
    {
      name: "Samsung 980 Pro 1TB NVMe",
      description:
        "M.2 NVMe PCIe 4.0 SSD, 7000MB/s read, 5100MB/s write, gaming",
      category: "M.2 NVMe SSD",
      costPrice: 90,
      price: 115,
      quantity: 30,
      supplier: "Samsung Philippines",
    },
    {
      name: "Seagate FireCuda 530 2TB NVMe",
      description: "M.2 NVMe PCIe 4.0 SSD, 7300MB/s read, PS5 compatible",
      category: "M.2 NVMe SSD",
      costPrice: 160,
      price: 195,
      quantity: 20,
      supplier: "Seagate Philippines",
    },
    {
      name: "WD Black SN850X 4TB NVMe",
      description:
        "M.2 NVMe PCIe 4.0 SSD, 7300MB/s read, maximum capacity gaming",
      category: "M.2 NVMe SSD",
      costPrice: 290,
      price: 350,
      quantity: 10,
      supplier: "WD Philippines",
    },
    // ── STORAGE: HDD ──
    {
      name: "Seagate Barracuda 500GB HDD",
      description:
        "3.5-inch HDD, 7200RPM, 32MB cache, reliable desktop storage",
      category: "HDD",
      costPrice: 30,
      price: 40,
      quantity: 30,
      supplier: "Seagate Philippines",
    },
    {
      name: "WD Blue 1TB HDD",
      description:
        "3.5-inch HDD, 7200RPM, 64MB cache, dependable everyday storage",
      category: "HDD",
      costPrice: 38,
      price: 48,
      quantity: 35,
      supplier: "WD Philippines",
    },
    {
      name: "Seagate Barracuda 2TB HDD",
      description: "3.5-inch HDD, 7200RPM, 256MB cache, large desktop storage",
      category: "HDD",
      costPrice: 50,
      price: 65,
      quantity: 30,
      supplier: "Seagate Philippines",
    },
    {
      name: "WD Red Plus 4TB NAS HDD",
      description:
        "3.5-inch HDD, 7200RPM, NASware 3.0, optimized for NAS systems",
      category: "HDD",
      costPrice: 85,
      price: 105,
      quantity: 20,
      supplier: "WD Philippines",
    },
    {
      name: "Seagate IronWolf 8TB NAS HDD",
      description: "3.5-inch HDD, 7200RPM, NAS/server storage, IronWolf Health",
      category: "HDD",
      costPrice: 155,
      price: 190,
      quantity: 10,
      supplier: "Seagate Philippines",
    },
    // ── STORAGE: External Storage ──
    {
      name: "SanDisk Ultra 64GB USB 3.0",
      description:
        "USB Flash Drive, 130MB/s read, compact design, 5-year warranty",
      category: "External Storage",
      costPrice: 8,
      price: 12,
      quantity: 60,
      supplier: "SanDisk Philippines",
    },
    {
      name: "Samsung BAR Plus 128GB USB",
      description: "USB 3.1 Flash Drive, 300MB/s read, durable metal housing",
      category: "External Storage",
      costPrice: 14,
      price: 20,
      quantity: 50,
      supplier: "Samsung Philippines",
    },
    {
      name: "WD Elements 1TB External HDD",
      description:
        "USB 3.0 external HDD, plug-and-play, compatible with PC and Mac",
      category: "External Storage",
      costPrice: 45,
      price: 58,
      quantity: 30,
      supplier: "WD Philippines",
    },
    {
      name: "Seagate Backup Plus 2TB External",
      description:
        "USB 3.0 external HDD, 200GB OneDrive, automatic backup software",
      category: "External Storage",
      costPrice: 60,
      price: 75,
      quantity: 25,
      supplier: "Seagate Philippines",
    },
    {
      name: "Samsung T7 500GB External SSD",
      description:
        "USB 3.2 Gen 2 portable SSD, 1050MB/s read, compact metal design",
      category: "External Storage",
      costPrice: 65,
      price: 82,
      quantity: 20,
      supplier: "Samsung Philippines",
    },
    {
      name: "WD My Passport 4TB External HDD",
      description:
        "USB 3.0 external HDD, hardware AES-256 encryption, auto backup",
      category: "External Storage",
      costPrice: 95,
      price: 118,
      quantity: 15,
      supplier: "WD Philippines",
    },
    // ── PERIPHERALS: Monitor ──
    {
      name: 'LG 24" FHD IPS Monitor',
      description:
        "24-inch 1920x1080 IPS, 75Hz, AMD FreeSync, sRGB 99%, HDMI+VGA",
      category: "Monitor",
      costPrice: 115,
      price: 142,
      quantity: 18,
      supplier: "LG Philippines",
    },
    {
      name: 'ASUS 27" FHD IPS Monitor',
      description: "27-inch 1920x1080 IPS, 75Hz, EyeCare flicker-free, HDMI+DP",
      category: "Monitor",
      costPrice: 130,
      price: 160,
      quantity: 15,
      supplier: "ASUS Philippines",
    },
    {
      name: 'BenQ 27" QHD 165Hz Gaming',
      description:
        "27-inch 2560x1440 IPS, 165Hz, HDR400, 1ms MPRT, gaming panel",
      category: "Monitor",
      costPrice: 280,
      price: 340,
      quantity: 12,
      supplier: "BenQ Philippines",
    },
    {
      name: 'Samsung 27" Curved QHD 165Hz',
      description: "27-inch 2560x1440 VA Curved, 165Hz, AMD FreeSync, gaming",
      category: "Monitor",
      costPrice: 240,
      price: 290,
      quantity: 14,
      supplier: "Samsung Philippines",
    },
    {
      name: 'ASUS TUF 27" QHD 165Hz',
      description: "27-inch 1440p IPS, 165Hz, G-Sync Compatible, HDR, gaming",
      category: "Monitor",
      costPrice: 290,
      price: 350,
      quantity: 10,
      supplier: "ASUS Philippines",
    },
    {
      name: 'Dell 27" 4K USB-C Monitor',
      description:
        "27-inch 3840x2160 IPS, USB-C 65W charging, productivity monitor",
      category: "Monitor",
      costPrice: 330,
      price: 395,
      quantity: 10,
      supplier: "Dell Philippines",
    },
    {
      name: 'LG 32" 4K Ergo IPS Monitor',
      description:
        "32-inch 4K IPS Ergo stand, USB-C, HDR, for work and creation",
      category: "Monitor",
      costPrice: 650,
      price: 780,
      quantity: 8,
      supplier: "LG Philippines",
    },
    {
      name: 'Samsung 32" Curved 4K Monitor',
      description:
        "32-inch 3840x2160 VA Curved, ultra-wide view, home office use",
      category: "Monitor",
      costPrice: 380,
      price: 450,
      quantity: 8,
      supplier: "Samsung Philippines",
    },
    // ── PERIPHERALS: Keyboard ──
    {
      name: "Logitech K120 Wired Membrane",
      description:
        "Full-size wired membrane keyboard, spill-resistant, quiet typing",
      category: "Keyboard",
      costPrice: 12,
      price: 18,
      quantity: 60,
      supplier: "Logitech Philippines",
    },
    {
      name: "Redragon K552 Mechanical RGB",
      description:
        "Wired mechanical keyboard, red switches, RGB backlit, compact",
      category: "Keyboard",
      costPrice: 35,
      price: 48,
      quantity: 40,
      supplier: "Redragon Philippines",
    },
    {
      name: "Keychron K2 Wireless Mechanical",
      description:
        "Wireless/BT mechanical keyboard, hot-swap, RGB, compact 75%",
      category: "Keyboard",
      costPrice: 70,
      price: 90,
      quantity: 25,
      supplier: "Keychron Philippines",
    },
    {
      name: "SteelSeries Apex Pro Mechanical",
      description:
        "Wired mech keyboard, adjustable actuation OmniPoint, OLED display",
      category: "Keyboard",
      costPrice: 155,
      price: 190,
      quantity: 15,
      supplier: "SteelSeries Philippines",
    },
    {
      name: "Logitech MX Keys Wireless",
      description:
        "Wireless membrane keyboard, smart backlit, multi-device pairing",
      category: "Keyboard",
      costPrice: 80,
      price: 100,
      quantity: 20,
      supplier: "Logitech Philippines",
    },
    {
      name: "ASUS ROG Strix Scope RGB",
      description: "Wired mechanical gaming keyboard, Cherry MX switches, RGB",
      category: "Keyboard",
      costPrice: 90,
      price: 115,
      quantity: 18,
      supplier: "ASUS Philippines",
    },
    // ── PERIPHERALS: Mouse ──
    {
      name: "Logitech B100 Wired Mouse",
      description:
        "Basic wired optical mouse, 800 DPI, 3 buttons, plug-and-play",
      category: "Mouse",
      costPrice: 8,
      price: 12,
      quantity: 70,
      supplier: "Logitech Philippines",
    },
    {
      name: "Logitech M185 Wireless Mouse",
      description: "2.4GHz wireless mouse, 1000 DPI, 12-month battery life",
      category: "Mouse",
      costPrice: 18,
      price: 25,
      quantity: 55,
      supplier: "Logitech Philippines",
    },
    {
      name: "Razer DeathAdder V2 Gaming",
      description:
        "Wired gaming mouse, 20000 DPI optical, 8 buttons, Chroma RGB",
      category: "Mouse",
      costPrice: 45,
      price: 58,
      quantity: 30,
      supplier: "Razer Philippines",
    },
    {
      name: "Logitech G502 HERO Gaming",
      description:
        "Wired gaming mouse, 25600 DPI HERO sensor, 11 programmable btns",
      category: "Mouse",
      costPrice: 55,
      price: 70,
      quantity: 25,
      supplier: "Logitech Philippines",
    },
    {
      name: "Logitech MX Master 3 Wireless",
      description:
        "Wireless productivity mouse, MagSpeed scroll, ergonomic, USB-C",
      category: "Mouse",
      costPrice: 85,
      price: 108,
      quantity: 20,
      supplier: "Logitech Philippines",
    },
    {
      name: "Razer Viper Ultimate Wireless",
      description:
        "Wireless gaming mouse, 20000 DPI, 70-hour battery, charging dock",
      category: "Mouse",
      costPrice: 110,
      price: 138,
      quantity: 15,
      supplier: "Razer Philippines",
    },
    // ── PERIPHERALS: Headset ──
    {
      name: "Mpow PC Wired Headset",
      description:
        "Wired PC headset with noise-cancelling mic, office use, foldable",
      category: "Headset",
      costPrice: 18,
      price: 25,
      quantity: 45,
      supplier: "Mpow Philippines",
    },
    {
      name: "HyperX Cloud Stinger 2",
      description: "Wired gaming headset, 50mm drivers, mic with hardware mute",
      category: "Headset",
      costPrice: 35,
      price: 46,
      quantity: 35,
      supplier: "HyperX Philippines",
    },
    {
      name: "Logitech G Pro X Wired Gaming",
      description:
        "Wired gaming headset, Blue Voice mic technology, DTS 2.0 surround",
      category: "Headset",
      costPrice: 90,
      price: 115,
      quantity: 22,
      supplier: "Logitech Philippines",
    },
    {
      name: "SteelSeries Arctis 7 Wireless",
      description:
        "Wireless gaming headset, 30-hour battery, ClearCast bidirectional mic",
      category: "Headset",
      costPrice: 120,
      price: 150,
      quantity: 20,
      supplier: "SteelSeries Philippines",
    },
    {
      name: "Sony WH-1000XM5 Wireless ANC",
      description:
        "Wireless noise-cancelling headphones, 30-hour battery, premium audio",
      category: "Headset",
      costPrice: 280,
      price: 340,
      quantity: 12,
      supplier: "Sony Philippines",
    },
    {
      name: "Jabra Evolve2 55 Office Wireless",
      description:
        "Wireless office headset, ANC, Microsoft Teams certified, USB-C",
      category: "Headset",
      costPrice: 240,
      price: 295,
      quantity: 10,
      supplier: "Jabra Philippines",
    },
    // ── PERIPHERALS: Speakers ──
    {
      name: "Logitech S120 2.0 Speakers",
      description: "Stereo 2.0 PC speakers, 2.3W RMS, 3.5mm aux input",
      category: "Speakers",
      costPrice: 15,
      price: 22,
      quantity: 50,
      supplier: "Logitech Philippines",
    },
    {
      name: "Edifier R1280T 2.0 Bookshelf",
      description:
        "Powered 2.0 bookshelf speakers, 42W RMS, dual RCA input, wood",
      category: "Speakers",
      costPrice: 75,
      price: 95,
      quantity: 25,
      supplier: "Edifier Philippines",
    },
    {
      name: "Logitech Z313 2.1 Speaker System",
      description:
        "2.1 speaker system, 25W RMS, dedicated subwoofer, bass control",
      category: "Speakers",
      costPrice: 48,
      price: 62,
      quantity: 30,
      supplier: "Logitech Philippines",
    },
    {
      name: "Edifier S350DB 2.1 Bluetooth",
      description:
        "2.1 Bluetooth speaker system, 150W RMS, remote, optical/coaxial",
      category: "Speakers",
      costPrice: 155,
      price: 190,
      quantity: 15,
      supplier: "Edifier Philippines",
    },
    {
      name: "Logitech Z906 5.1 Surround Sound",
      description:
        "5.1 surround sound system, 500W peak, Dolby Digital, DTS decode",
      category: "Speakers",
      costPrice: 290,
      price: 350,
      quantity: 8,
      supplier: "Logitech Philippines",
    },
    // ── ACCESSORIES: CPU Cooler ──
    {
      name: "Cooler Master Hyper 212",
      description:
        "Air CPU cooler, 120mm fan, universal LGA1700/AM5/AM4 support",
      category: "CPU Cooler",
      costPrice: 35,
      price: 46,
      quantity: 35,
      supplier: "Cooler Master Philippines",
    },
    {
      name: "be quiet! Pure Rock 2",
      description:
        "Air CPU cooler, 120mm silent fan, compatible with LGA1700 and AM5",
      category: "CPU Cooler",
      costPrice: 30,
      price: 40,
      quantity: 30,
      supplier: "be quiet! Philippines",
    },
    {
      name: "Noctua NH-D15 Air Cooler",
      description:
        "Dual tower air cooler, 2x140mm fans, ultra-quiet, top TDP rating",
      category: "CPU Cooler",
      costPrice: 85,
      price: 108,
      quantity: 20,
      supplier: "Noctua Philippines",
    },
    {
      name: "NZXT Kraken X63 280mm AIO",
      description: "280mm AIO liquid cooler, dual 140mm fans, RGB pump head",
      category: "CPU Cooler",
      costPrice: 130,
      price: 165,
      quantity: 15,
      supplier: "NZXT Philippines",
    },
    {
      name: "Corsair H150i Elite 360mm AIO",
      description: "360mm AIO liquid cooler, 3x120mm fans, LCD display, iCUE",
      category: "CPU Cooler",
      costPrice: 200,
      price: 248,
      quantity: 10,
      supplier: "Corsair Philippines",
    },
    // ── ACCESSORIES: Case Fan ──
    {
      name: "be quiet! Silent Wings 3 120mm",
      description: "Ultra-silent 120mm case fan, 1450 RPM, 3-pin connector",
      category: "Case Fan",
      costPrice: 15,
      price: 22,
      quantity: 55,
      supplier: "be quiet! Philippines",
    },
    {
      name: "Corsair LL120 RGB 120mm Fan",
      description:
        "RGB 120mm case fan, 16 individual LEDs, 1500 RPM, iCUE support",
      category: "Case Fan",
      costPrice: 18,
      price: 25,
      quantity: 60,
      supplier: "Corsair Philippines",
    },
    {
      name: "NZXT Aer RGB 140mm Fan",
      description: "RGB 140mm case fan, Fluid Dynamic Bearing, 1500 RPM max",
      category: "Case Fan",
      costPrice: 22,
      price: 30,
      quantity: 50,
      supplier: "NZXT Philippines",
    },
    {
      name: "Lian Li Uni Fan SL140 ARGB",
      description: "140mm ARGB case fan, daisy-chain system, low-noise profile",
      category: "Case Fan",
      costPrice: 28,
      price: 38,
      quantity: 40,
      supplier: "Lian Li Philippines",
    },
    // ── ACCESSORIES: Cable & Adapter ──
    {
      name: "HDMI 2.1 Cable 2m",
      description: "High-speed HDMI 2.1 cable, supports 8K and 4K 120Hz gaming",
      category: "Cable & Adapter",
      costPrice: 8,
      price: 14,
      quantity: 80,
      supplier: "Generic Supplier PH",
    },
    {
      name: "DisplayPort 1.4 Cable 1.8m",
      description: "DP 1.4 cable, 8K/4K 144Hz support, 32.4Gbps bandwidth",
      category: "Cable & Adapter",
      costPrice: 10,
      price: 16,
      quantity: 70,
      supplier: "Generic Supplier PH",
    },
    {
      name: "USB-C to USB-A Cable 1m",
      description:
        "USB 3.1 Gen 2 cable, 10Gbps data transfer, 3A charging support",
      category: "Cable & Adapter",
      costPrice: 5,
      price: 9,
      quantity: 100,
      supplier: "Generic Supplier PH",
    },
    {
      name: "SATA III Data Cable 0.5m",
      description:
        "6Gbps SATA data cable for HDD/SSD, L-shape connector included",
      category: "Cable & Adapter",
      costPrice: 3,
      price: 6,
      quantity: 120,
      supplier: "Generic Supplier PH",
    },
    {
      name: "PCIe 4.0 x16 Riser Cable 200mm",
      description:
        "PCIe 4.0 vertical GPU riser cable, 200mm length, for case mods",
      category: "Cable & Adapter",
      costPrice: 22,
      price: 32,
      quantity: 25,
      supplier: "Generic Supplier PH",
    },
    // ── ACCESSORIES: Thermal Paste ──
    {
      name: "Arctic MX-4 Thermal Paste 4g",
      description:
        "High-performance thermal compound, 8.5 W/mK conductivity, non-conductive",
      category: "Thermal Paste",
      costPrice: 7,
      price: 12,
      quantity: 80,
      supplier: "Arctic Philippines",
    },
    {
      name: "Noctua NT-H1 Thermal Paste 3.5g",
      description:
        "Premium thermal paste, excellent stability, 5-year durability",
      category: "Thermal Paste",
      costPrice: 8,
      price: 14,
      quantity: 70,
      supplier: "Noctua Philippines",
    },
    {
      name: "Thermal Grizzly Kryonaut 1g",
      description:
        "Ultra-premium thermal compound, 12.5 W/mK, for extreme OC use",
      category: "Thermal Paste",
      costPrice: 9,
      price: 16,
      quantity: 60,
      supplier: "Thermal Grizzly PH",
    },
    // ── ACCESSORIES: Network Device ──
    {
      name: "TP-Link TL-WN823N USB WiFi",
      description: "300Mbps 2.4GHz USB WiFi adapter, mini size, plug-and-play",
      category: "Network Device",
      costPrice: 12,
      price: 18,
      quantity: 50,
      supplier: "TP-Link Philippines",
    },
    {
      name: "TP-Link Archer T3U Plus USB WiFi",
      description:
        "1300Mbps dual-band USB WiFi adapter, high-gain external antenna",
      category: "Network Device",
      costPrice: 22,
      price: 32,
      quantity: 40,
      supplier: "TP-Link Philippines",
    },
    {
      name: "TP-Link TG-3468 PCIe NIC",
      description:
        "Gigabit Ethernet PCIe network card, desktop upgrade, Wake-on-LAN",
      category: "Network Device",
      costPrice: 18,
      price: 26,
      quantity: 35,
      supplier: "TP-Link Philippines",
    },
    {
      name: "Intel AX200 WiFi 6 PCIe Card",
      description: "WiFi 6 + Bluetooth 5.2 PCIe card, 2400Mbps, MU-MIMO, OFDMA",
      category: "Network Device",
      costPrice: 28,
      price: 40,
      quantity: 30,
      supplier: "Intel Philippines",
    },
    {
      name: "TP-Link Archer AX21 WiFi 6 Router",
      description: "WiFi 6 AX1800 router, dual-band, MU-MIMO, OFDMA, OneMesh",
      category: "Network Device",
      costPrice: 60,
      price: 78,
      quantity: 20,
      supplier: "TP-Link Philippines",
    },
  ];

  // Initialize inventory with default products if empty
  if (inventory.length === 0) {
    inventory = DEFAULT_PRODUCTS.map((p, i) => ({
      id: 1000 + i,
      name: p.name,
      description: p.description,
      category: p.category,
      costPrice: p.costPrice,
      price: p.price,
      quantity: p.quantity,
      supplier: p.supplier,
      owner: randNames[(1000 + i) % randNames.length],
      isCatalog: true,
      purpose: "For Sale",
      approved: true,
      condition: "New",
      listedDate: new Date(
        Date.now() - Math.random() * 15 * 86400000,
      ).toISOString(),
    }));
    localStorage.setItem("inventory", JSON.stringify(inventory));
  }

  // ── Market seed sellers (random demo listings) ──────────────────────
  const MARKET_SEEDS_DATA = [
    {
      name: "Intel Core i5-13600K",
      category: "CPU",
      price: 285,
      qty: 8,
      cond: "New",
      owner: "TechDealerPH",
      sid: "1847",
      desc: "Mid-range desktop CPU, 14 cores LGA1700, sealed box",
    },
    {
      name: "AMD Ryzen 7 5800X",
      category: "CPU",
      price: 278,
      qty: 5,
      cond: "Like New",
      owner: "TechDealerPH",
      sid: "1847",
      desc: "High-end AM4 CPU, lightly used, excellent condition",
    },
    {
      name: "NVIDIA GeForce RTX 3070",
      category: "GPU",
      price: 435,
      qty: 3,
      cond: "New",
      owner: "TechDealerPH",
      sid: "1847",
      desc: "High-end 8GB GDDR6 GPU, sealed box",
    },
    {
      name: "AMD Radeon RX 6600",
      category: "GPU",
      price: 248,
      qty: 6,
      cond: "Good",
      owner: "TechDealerPH",
      sid: "1847",
      desc: "Mid-range 8GB GPU, tested and fully working",
    },
    {
      name: "Corsair Vengeance 16GB DDR4",
      category: "RAM",
      price: 48,
      qty: 15,
      cond: "New",
      owner: "GadgetHubPH",
      sid: "2391",
      desc: "DDR4-3600MHz gaming RAM, brand new sealed",
    },
    {
      name: "G.Skill Trident Z5 16GB DDR5",
      category: "RAM",
      price: 99,
      qty: 10,
      cond: "New",
      owner: "GadgetHubPH",
      sid: "2391",
      desc: "DDR5-6000MHz ultra-fast gaming RAM, RGB",
    },
    {
      name: "Samsung 980 Pro 1TB NVMe",
      category: "M.2 NVMe SSD",
      price: 109,
      qty: 12,
      cond: "New",
      owner: "GadgetHubPH",
      sid: "2391",
      desc: "PCIe 4.0 NVMe SSD, 7000MB/s read, sealed",
    },
    {
      name: "WD Blue SN570 500GB NVMe",
      category: "M.2 NVMe SSD",
      price: 53,
      qty: 18,
      cond: "New",
      owner: "GadgetHubPH",
      sid: "2391",
      desc: "PCIe 3.0 NVMe, 3500MB/s, great budget upgrade",
    },
    {
      name: 'ASUS 27" FHD IPS Monitor',
      category: "Monitor",
      price: 148,
      qty: 4,
      cond: "New",
      owner: "PCWorldMNL",
      sid: "3052",
      desc: "27-inch 1080p IPS, 75Hz, EyeCare, HDMI+DP",
    },
    {
      name: 'BenQ 27" QHD 165Hz Gaming',
      category: "Monitor",
      price: 332,
      qty: 3,
      cond: "New",
      owner: "PCWorldMNL",
      sid: "3052",
      desc: "27-inch 1440p IPS gaming monitor, HDR400",
    },
    {
      name: "Logitech G502 HERO Gaming",
      category: "Mouse",
      price: 65,
      qty: 9,
      cond: "New",
      owner: "PCWorldMNL",
      sid: "3052",
      desc: "25600 DPI wired gaming mouse, 11 buttons",
    },
    {
      name: "Redragon K552 Mechanical RGB",
      category: "Keyboard",
      price: 45,
      qty: 11,
      cond: "New",
      owner: "PCWorldMNL",
      sid: "3052",
      desc: "Wired mech keyboard, red switches, RGB backlit",
    },
    {
      name: "HyperX Cloud Stinger 2",
      category: "Headset",
      price: 43,
      qty: 7,
      cond: "New",
      owner: "PCWorldMNL",
      sid: "3052",
      desc: "Wired gaming headset, 50mm drivers, mute button",
    },
    {
      name: "Seagate Barracuda 2TB HDD",
      category: "HDD",
      price: 61,
      qty: 14,
      cond: "New",
      owner: "ByteStorePH",
      sid: "4178",
      desc: "3.5-inch 7200RPM HDD, ideal for bulk storage",
    },
    {
      name: "WD My Passport 4TB External HDD",
      category: "External Storage",
      price: 113,
      qty: 6,
      cond: "Like New",
      owner: "ByteStorePH",
      sid: "4178",
      desc: "USB 3.0 portable HDD, AES-256 encryption",
    },
    {
      name: "Samsung T7 500GB External SSD",
      category: "External Storage",
      price: 79,
      qty: 8,
      cond: "New",
      owner: "ByteStorePH",
      sid: "4178",
      desc: "USB 3.2 Gen 2 SSD, 1050MB/s, compact metal",
    },
    {
      name: "Crucial MX500 1TB",
      category: "SATA SSD",
      price: 88,
      qty: 10,
      cond: "Good",
      owner: "ByteStorePH",
      sid: "4178",
      desc: "2.5-inch SATA SSD, 560MB/s, lightly used",
    },
    {
      name: "NVIDIA GeForce RTX 4070",
      category: "GPU",
      price: 575,
      qty: 2,
      cond: "New",
      owner: "GameSetupPH",
      sid: "5634",
      desc: "Latest-gen GPU, 12GB GDDR6X, DLSS 3, sealed",
    },
    {
      name: "SteelSeries Arctis 7 Wireless",
      category: "Headset",
      price: 143,
      qty: 4,
      cond: "Good",
      owner: "GameSetupPH",
      sid: "5634",
      desc: "Wireless gaming headset, 30hr battery, used",
    },
    {
      name: "Logitech MX Master 3 Wireless",
      category: "Mouse",
      price: 102,
      qty: 5,
      cond: "Like New",
      owner: "GameSetupPH",
      sid: "5634",
      desc: "Premium wireless mouse, MagSpeed scroll",
    },
    {
      name: "Keychron K2 Wireless Mechanical",
      category: "Keyboard",
      price: 87,
      qty: 6,
      cond: "New",
      owner: "GameSetupPH",
      sid: "5634",
      desc: "Wireless/BT mech keyboard, hot-swap, RGB",
    },
    {
      name: "Corsair 5000D Airflow",
      category: "Computer Case",
      price: 153,
      qty: 3,
      cond: "New",
      owner: "PCBuilderPro",
      sid: "6829",
      desc: "Mid-tower ATX, mesh front, high airflow",
    },
    {
      name: "Seasonic Focus GX-750 Gold",
      category: "PSU",
      price: 119,
      qty: 5,
      cond: "New",
      owner: "PCBuilderPro",
      sid: "6829",
      desc: "750W 80+ Gold fully modular PSU, 10-yr warranty",
    },
    {
      name: "NZXT Kraken X63 280mm AIO",
      category: "CPU Cooler",
      price: 158,
      qty: 4,
      cond: "New",
      owner: "PCBuilderPro",
      sid: "6829",
      desc: "280mm AIO liquid cooler, dual 140mm RGB fans",
    },
    {
      name: "be quiet! Pure Rock 2",
      category: "CPU Cooler",
      price: 37,
      qty: 8,
      cond: "Good",
      owner: "PCBuilderPro",
      sid: "6829",
      desc: "Silent air cooler, 120mm fan, LGA1700/AM5/AM4",
    },
  ];

  // Seed market items into localStorage once (separate from main inventory)
  if (!localStorage.getItem("marketSeeded")) {
    const seeds = MARKET_SEEDS_DATA.map((s, i) => ({
      id: 9000000 + i,
      name: s.name,
      description: s.desc,
      category: s.category,
      price: s.price,
      costPrice: parseFloat((s.price * 0.8).toFixed(2)),
      quantity: s.qty,
      supplier: s.owner,
      owner: s.owner,
      sellerId: s.sid,
      purpose: "For Sale",
      approved: true,
      isSeed: true,
      condition: s.cond,
      listedDate: new Date(
        Date.now() - Math.random() * 25 * 86400000,
      ).toISOString(),
    }));
    localStorage.setItem("marketSeedItems", JSON.stringify(seeds));
    localStorage.setItem("marketSeeded", "true");
  }

  // Merge seeds into in-memory inventory (never written back to storage)
  {
    const seeds = JSON.parse(localStorage.getItem("marketSeedItems") || "[]");
    seeds.forEach((s) => {
      if (!inventory.some((p) => p.id === s.id)) inventory.push(s);
    });
  }

  // Elements
  const inventoryTbody = document.getElementById("inventory-tbody");
  const productModal = document.getElementById("product-modal");
  const stockModal = document.getElementById("stock-modal");
  const addProductBtn = document.getElementById("add-product-btn");
  const clearInventoryBtn = document.getElementById("clear-inventory-btn");
  const buyModal = document.getElementById("buy-modal");
  const marketTbody = document.getElementById("market-tbody");

  // Category Dependent Dropdown Logic
  const mainCategorySelect = document.getElementById("prod-main-category");
  const subCategorySelect = document.getElementById("prod-category");

  const subCategories = {
    "Core Components": [
      "CPU",
      "Motherboard",
      "RAM",
      "GPU",
      "PSU",
      "Computer Case",
    ],
    "Storage Devices": ["SATA SSD", "M.2 NVMe SSD", "HDD", "External Storage"],
    Peripherals: ["Monitor", "Keyboard", "Mouse", "Headset", "Speakers"],
    Accessories: [
      "CPU Cooler",
      "Case Fan",
      "Cable & Adapter",
      "Thermal Paste",
      "Network Device",
    ],
  };

  if (mainCategorySelect && subCategorySelect) {
    mainCategorySelect.addEventListener("change", function () {
      subCategorySelect.innerHTML =
        '<option value="" disabled selected>Select Specific Part</option>';
      subCategorySelect.disabled = false;
      if (subCategories[this.value]) {
        subCategories[this.value].forEach((item) => {
          subCategorySelect.innerHTML += `<option value="${item}" style="background:#2c3e50;">${item}</option>`;
        });
      }
    });
  }

  // Stats Elements
  const elTotalProducts = document.getElementById("inv-total-products");
  const elTotalValue = document.getElementById("inv-total-value");
  const elTotalKeep = document.getElementById("inv-total-keep");
  const elTotalSale = document.getElementById("inv-total-sale");
  const elOutStock = document.getElementById("inv-out-stock");

  function saveInventory() {
    // Never persist seed items — they live only in memory
    const toSave = inventory.filter((p) => !p.isSeed);
    localStorage.setItem("inventory", JSON.stringify(toSave));
    renderInventory();
    if (typeof window.renderDashboard === "function") window.renderDashboard();
    if (typeof window.renderUserInventory === "function") window.renderUserInventory();
  }

  function renderInventory() {
    if (!inventoryTbody) return; // Not on dashboard page

    // Always pull the freshest data so admin approvals show instantly
    inventory = JSON.parse(localStorage.getItem("inventory")) || [];

    const searchTerm =
      document.getElementById("inventory-search")?.value.toLowerCase() || "";
    const filterCategory =
      document.getElementById("inventory-filter")?.value || "all";

    inventoryTbody.innerHTML = "";

    let totalValue = 0;
    let totalKeep = 0;
    let totalSale = 0;

    const currentUser = localStorage.getItem("currentUser") || "Unknown";

    // Render Table Rows
    inventory.forEach((product) => {
      if (product.isSeed) return; // never show market seeds in inventory view
      if (currentUser === "Admin Richard") {
        // Admin sees user-submitted requests, and also their own official stock parts (where owner is System or isCatalog)
      } else {
        // Regular users see only their own listings that are listed for sale
        if (product.owner !== currentUser) return;
        if (product.purpose !== "For Sale") return;
      }

      totalValue += product.price * product.quantity;

      // Filter logic
      if (filterCategory !== "all" && product.category !== filterCategory) {
        return;
      }
      if (
        searchTerm &&
        !product.name.toLowerCase().includes(searchTerm) &&
        !product.category.toLowerCase().includes(searchTerm) &&
        !(product.description || "").toLowerCase().includes(searchTerm)
      ) {
        return;
      }

      const tr = document.createElement("tr");

      // Highlight low stock / out of stock
      let stockClass = "";
      let stockText = product.quantity;
      if (product.quantity === 0) {
        stockClass = "text-danger";
        stockText = "Out of Stock";
      } else if (product.quantity < 10) {
        stockClass = "text-warning";
      }

      let actionButtons = "";
      if (currentUser === "Admin Richard") {
        if (product.purpose === "To Keep") {
          actionButtons = `
                        <span style="color: #f39c12; font-size: 0.9em; margin-right: 10px; font-weight: bold;">To Keep</span>
                        <button class="action-btn btn-delete" onclick="deleteProduct(${product.id})">Del</button>
                    `;
        } else {
          actionButtons = `
                        <button class="action-btn" style="background: ${product.approved ? "#96c93d" : "#f39c12"}; color: white;" onclick="approveProduct(${product.id})">${product.approved ? "Approved" : "Approve"}</button>
                        <button class="action-btn btn-edit" onclick="editProduct(${product.id})">Edit</button>
                        <button class="action-btn btn-delete" onclick="deleteProduct(${product.id})">Del</button>
                    `;
        }
      } else {
        const statusBadge = `<div style="margin-bottom:6px;"><span style="background:${product.approved ? "rgba(150,201,61,0.15)" : "rgba(255,159,67,0.12)"};color:${product.approved ? "#96c93d" : "#ff9f43"};padding:3px 10px;border-radius:20px;font-size:0.73rem;font-weight:700;border:1px solid ${product.approved ? "rgba(150,201,61,0.35)" : "rgba(255,159,67,0.3)"};transition:all .3s;">${product.approved ? "✅ Approved" : "⏳ Pending"}</span></div>`;
        actionButtons = `
          ${statusBadge}
          <button class="action-btn btn-edit" onclick="editProduct(${product.id})">Edit</button>
          <button class="action-btn btn-delete" onclick="deleteProduct(${product.id})">Del</button>
        `;
      }

      tr.innerHTML = `
                <td style="font-size:.8rem;">
                  <span style="color:rgba(255,255,255,0.5);">#${product.id}</span>
                </td>
                <td>
                  <span style="color:#4facfe;font-weight:600;font-size:.85rem;">${product.owner || "Unknown"}</span>
                </td>
                <td>
                  <strong>${product.name}</strong>
                  ${product.description ? `<br><small style="color:rgba(255,255,255,0.45);font-size:0.75rem;">${product.description.length > 60 ? product.description.substring(0, 60) + "\u2026" : product.description}</small>` : ""}
                  <br><small style="color:rgba(255,255,255,0.35)">📦 ${product.supplier}</small>
                </td>
                <td><span style="background:rgba(79,172,254,.1);color:#4facfe;padding:2px 8px;border-radius:6px;font-size:.78rem;">${product.category}</span></td>
                <td style="color:rgba(255,200,100,0.85);">$${parseFloat(product.costPrice || 0).toFixed(2)}</td>
                <td style="color:#96c93d;font-weight:700;">$${parseFloat(product.price).toFixed(2)}</td>
                <td class="${stockClass}">${stockText}</td>
                <td>
                    ${actionButtons}
                </td>
            `;
      inventoryTbody.innerHTML += tr.outerHTML;

      if (product.purpose === "To Keep") {
        totalKeep++;
      } else {
        totalSale++;
      }
    });

    // Show empty state for admin when no user requests exist
    if (currentUser === "Admin Richard" && inventoryTbody.innerHTML === "") {
      inventoryTbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:50px 20px;opacity:.45;font-size:.9rem;">
        📥 No user requests yet.<br><small>When users add products, they will appear here for your approval.</small>
      </td></tr>`;
    }

    if (elTotalProducts)
      elTotalProducts.textContent = document.querySelectorAll(
        "#inventory-tbody tr",
      ).length;
    if (elTotalKeep) elTotalKeep.textContent = totalKeep;
    if (elTotalSale) elTotalSale.textContent = totalSale;
    if (elTotalValue)
      elTotalValue.textContent = `$${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  }

  // ── Render User Owned Inventory (Separate View) ──────────────────
  // ── User Owned Assets Filtering & Grid Renderer ──────────────────
  window.userInventoryFilter = "owned"; // default filter is items inside user vault

  window.toggleUserInventoryFilter = function (filter) {
    window.userInventoryFilter = filter;
    renderUserInventory();
  };

  window.cancelListingOwnedAsset = function (id) {
    inventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const product = inventory.find((p) => p.id == id);
    if (!product) return;

    if (confirm(`Cancel listing for ${product.name} and return it to your vault?`)) {
      product.purpose = "To Keep";
      product.approved = false; // Put back to default state
      saveInventory();
      renderUserInventory();

      logActivity("❌ Cancelled Asset Listing", {
        name: product.name,
        supplier: product.supplier,
        amountQty: `Returned to Vault | Qty: ${product.quantity}`,
      });
      alert(`Success! ${product.name} is now safely back in your owned vault assets!`);
    }
  };

  window.toggleUserInventoryCategoryFilter = function (cat) {
    if (window.userInventoryCategoryFilter === cat) {
      window.userInventoryCategoryFilter = null;
    } else {
      window.userInventoryCategoryFilter = cat;
    }
    renderUserInventory();
  };

  window.renderUserInventory = function () {
    const grid = document.getElementById("user-inventory-grid");
    if (!grid) return;

    // Get fresh data
    inventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const currentUser = localStorage.getItem("currentUser") || "Unknown";

    grid.innerHTML = "";
    let totalQty = 0;
    let totalValue = 0;
    let forSaleQty = 0;

    const activeFilter = window.userInventoryFilter || "owned";

    // 1. First Pass: Compute statistics regardless of active filter
    const salesMap = buildSalesMap();
    const catCounts = {};
    inventory.forEach((product) => {
      if (product.owner !== currentUser) return;
      if (product.quantity <= 0) return; // Only count active owned items

      const isForSale = product.purpose === "For Sale";
      totalQty += product.quantity;
      totalValue += product.price * product.quantity;
      if (isForSale) {
        forSaleQty += product.quantity;
      }

      // Count categories
      const cat = product.category || "Other";
      catCounts[cat] = (catCounts[cat] || 0) + product.quantity;
    });

    // Render Category Breakdown Badges
    const breakdownPanel = document.getElementById("user-inventory-breakdown-panel");
    const breakdownBadges = document.getElementById("user-inventory-breakdown-badges");
    const clearCatBtn = document.getElementById("clear-cat-filter-btn");

    if (breakdownPanel && breakdownBadges) {
      const categories = Object.keys(catCounts);
      if (categories.length > 0) {
        breakdownPanel.style.display = "flex";

        const categoryEmojis = {
          "cpu": "💻",
          "gpu": "🎮",
          "ram": "⚡",
          "motherboard": "🔌",
          "power supply": "🔋",
          "psu": "🔋",
          "cooling": "❄️",
          "fan": "❄️",
          "cpu cooler": "❄️",
          "storage": "💾",
          "ssd": "💾",
          "hdd": "💾",
          "sata ssd": "💾",
          "m.2 nvme ssd": "💾",
          "case": "🖥️",
          "monitor": "📺",
          "keyboard": "⌨️",
          "mouse": "🖱️",
          "headset": "🎧",
          "speaker": "🔊",
          "network": "🌐",
          "thermal paste": "🧪"
        };

        breakdownBadges.innerHTML = categories.map((cat) => {
          const count = catCounts[cat];
          const lowerCat = cat.toLowerCase();
          let emoji = "📦";
          for (const key in categoryEmojis) {
            if (lowerCat.includes(key)) {
              emoji = categoryEmojis[key];
              break;
            }
          }

          const isActive = window.userInventoryCategoryFilter === cat;
          const badgeBg = isActive
            ? "linear-gradient(135deg, #00f2fe, #4facfe)"
            : "rgba(255, 255, 255, 0.05)";
          const badgeBorder = isActive
            ? "1px solid #00f2fe"
            : "1px solid rgba(255, 255, 255, 0.08)";
          const badgeColor = isActive
            ? "#0f172a"
            : "rgba(255, 255, 255, 0.85)";
          const badgeShadow = isActive
            ? "0 4px 12px rgba(0, 242, 254, 0.35)"
            : "none";

          return `
            <div onclick="toggleUserInventoryCategoryFilter('${cat}')" style="display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: ${badgeBg}; border: ${badgeBorder}; color: ${badgeColor}; border-radius: 8px; font-family: 'Outfit', sans-serif; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: all 0.2s ease; box-shadow: ${badgeShadow}; user-select: none;">
              <span>${emoji}</span>
              <span>${cat}</span>
              <span style="background: ${isActive ? 'rgba(15, 23, 42, 0.15)' : 'rgba(255, 255, 255, 0.1)'}; padding: 1px 6px; border-radius: 20px; font-size: 0.75rem;">${count}</span>
            </div>
          `;
        }).join("");

        if (window.userInventoryCategoryFilter) {
          if (clearCatBtn) {
            clearCatBtn.style.display = "block";
            clearCatBtn.onclick = function () {
              window.userInventoryCategoryFilter = null;
              renderUserInventory();
            };
          }
        } else {
          if (clearCatBtn) clearCatBtn.style.display = "none";
        }
      } else {
        breakdownPanel.style.display = "none";
      }
    }

    // 2. Second Pass: Render filtered items to the grid
    inventory.forEach((product) => {
      if (product.owner !== currentUser) return;
      if (product.quantity <= 0) return; // Only render active owned items

      const isForSale = product.purpose === "For Sale";

      // Filter check
      if (activeFilter === "for_sale" && !isForSale) return;
      // Show listed items in 'owned' filter as permanent vault items

      // Category filter check
      if (window.userInventoryCategoryFilter && product.category !== window.userInventoryCategoryFilter) return;

      const enriched = enrichProduct(product, salesMap);
      const catClass = getCategoryClass(enriched.category);

      const card = document.createElement("div");
      card.className = `mkt-card ${catClass}`;

      // Action button based on listing status
      let actionBtnHtml = "";
      if (isForSale) {
        actionBtnHtml = `
          <button class="mkt-card-btn btn-buy-now" style="background: linear-gradient(135deg, #e74c3c, #ff6b6b); box-shadow: 0 4px 15px rgba(231, 76, 60, 0.2);" onclick="cancelListingOwnedAsset(${enriched.id})">
            ❌ CANCEL LISTING
          </button>
        `;
      } else {
        actionBtnHtml = `
          <button class="mkt-card-btn btn-buy-now" style="background: linear-gradient(135deg, #00f2fe, #4facfe); box-shadow: 0 4px 15px rgba(0, 242, 254, 0.2);" onclick="listOwnedAssetForSale(${enriched.id})">
            🏷️ SELL THIS ASSET
          </button>
        `;
      }

      const saleBadge = isForSale
        ? `<span class="mkt-card-cond-badge font-bold" style="background: rgba(46, 204, 113, 0.15); color: #2ecc71; border: 1px solid rgba(46, 204, 113, 0.3); text-shadow: 0 0 8px rgba(46, 204, 113, 0.5);">🏷️ Listed for Sale</span>`
        : "";

      card.innerHTML = `
        <div class="mkt-card-header">
          <span class="mkt-card-cat-badge font-bold">${enriched.category}</span>
          <div style="display: flex; gap: 6px; align-items: center;">
            ${saleBadge}
            <span class="mkt-card-cond-badge ${COND_CLASS[enriched.condition] || "cond-good"} font-bold">
              ${COND_EMOJI[enriched.condition] || "✨"} ${enriched.condition || "New"}
            </span>
          </div>
        </div>
        <div class="mkt-card-icon-container" style="height: 110px; display: flex; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.18); border-radius: 12px; margin: 12px 0; border: 1px solid rgba(255, 255, 255, 0.05); position: relative; overflow: hidden;">
          <div class="mkt-card-icon-wrapper">
            ${getStaticIconHtml(enriched.category)}
          </div>
        </div>
        
        <h3 class="mkt-card-title font-bold" title="${enriched.name}">${enriched.category} ${enriched.name} (Qty: ${enriched.quantity})</h3>
        
        <div class="mkt-card-meta">
          <span class="mkt-card-seller" style="color: #4facfe;">📦 ${enriched.supplier || "Supplier: N/A"}</span>
          <span class="mkt-card-time" style="font-size:0.75rem; opacity:0.6;">Asset ID: #${enriched.id}</span>
        </div>
        
        <p class="mkt-card-desc" title="${enriched.description || ""}">${enriched.description || "High quality components stored safely inside your vault."}</p>
        
        <div class="mkt-card-pricing-row">
          <div class="mkt-card-price-block">
            <span class="mkt-card-price-lbl">VALUE</span>
            <span class="mkt-card-price-val">$${parseFloat(enriched.price).toFixed(2)}</span>
          </div>
          <div class="mkt-card-stock-block">
            <div class="mkt-card-stock-status">
              <span class="status-badge status-high" style="background:rgba(0, 242, 254, 0.1); color:#00f2fe; border:1px solid rgba(0, 242, 254, 0.25);">
                ${enriched.quantity} Owned
              </span>
            </div>
            <div class="mkt-card-rating">${starsHtml(enriched.rating, enriched.totalSold)}</div>
          </div>
        </div>
        
        <div class="mkt-card-actions">
          <div class="mkt-card-row-1">
            <button class="mkt-card-btn btn-view" onclick="openMarketDetail(${enriched.id})">🔍 VIEW DETAILS</button>
          </div>
          ${actionBtnHtml}
        </div>
      `;
      grid.appendChild(card);
    });

    if (grid.innerHTML === "") {
      const emptyMsg = activeFilter === "for_sale"
        ? "Wala ka pang mga listed items na ibinebenta sa Global Market."
        : "Walang laman ang iyong inventory vault.";
      grid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding:60px 40px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; color:rgba(255,255,255,0.45); font-size:1rem; font-family:'Outfit',sans-serif;">
        ${emptyMsg}<br><small style="font-size: 0.8rem; margin-top: 8px; display: block; opacity: 0.65;">Pumunta sa 🌐 Global Market upang bumili ng PC parts o i-click ang ibang card tabs sa itaas!</small>
      </div>`;
    }

    // 3. Update dynamic labels
    const elUserQty = document.getElementById("user-inv-total-qty");
    const elUserVal = document.getElementById("user-inv-total-value");
    const elUserForSale = document.getElementById("user-inv-for-sale-qty");

    if (elUserQty) elUserQty.textContent = totalQty;
    if (elUserVal) elUserVal.textContent = `$${totalValue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
    if (elUserForSale) elUserForSale.textContent = forSaleQty;

    // 4. Update card active designs dynamically
    const cardOwned = document.getElementById("card-filter-owned");
    const cardValue = document.getElementById("card-filter-value");
    const cardForSale = document.getElementById("card-filter-for-sale");

    if (cardOwned) {
      if (activeFilter === "owned") {
        cardOwned.style.borderColor = "#a855f7";
        cardOwned.style.boxShadow = "0 8px 25px rgba(168, 85, 247, 0.25)";
        cardOwned.style.background = "linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(236, 72, 153, 0.15))";
      } else {
        cardOwned.style.borderColor = "rgba(255,255,255,0.05)";
        cardOwned.style.boxShadow = "none";
        cardOwned.style.background = "linear-gradient(135deg, rgba(168, 85, 247, 0.05), rgba(236, 72, 153, 0.05))";
      }
    }
    if (cardValue) {
      if (activeFilter === "owned") {
        cardValue.style.borderColor = "#00f2fe";
        cardValue.style.boxShadow = "0 8px 25px rgba(0, 242, 254, 0.25)";
        cardValue.style.background = "linear-gradient(135deg, rgba(0, 242, 254, 0.15), rgba(79, 172, 254, 0.15))";
      } else {
        cardValue.style.borderColor = "rgba(255,255,255,0.05)";
        cardValue.style.boxShadow = "none";
        cardValue.style.background = "linear-gradient(135deg, rgba(0, 242, 254, 0.05), rgba(79, 172, 254, 0.05))";
      }
    }
    if (cardForSale) {
      if (activeFilter === "for_sale") {
        cardForSale.style.borderColor = "#2ecc71";
        cardForSale.style.boxShadow = "0 8px 25px rgba(46, 204, 113, 0.25)";
        cardForSale.style.background = "linear-gradient(135deg, rgba(46, 204, 113, 0.15), rgba(46, 204, 113, 0.05))";
      } else {
        cardForSale.style.borderColor = "rgba(255,255,255,0.05)";
        cardForSale.style.boxShadow = "none";
        cardForSale.style.background = "linear-gradient(135deg, rgba(46, 204, 113, 0.05), rgba(46, 204, 113, 0.01))";
      }
    }
  };

  window.listOwnedAssetForSale = function (id) {
    const product = inventory.find((p) => p.id == id);
    if (!product) return;

    let suggestedPrice = product.price;
    const officialItem = inventory.find(p => 
      (p.owner === "System" || (p.owner && p.owner.includes("Admin")) || p.isSeed || p.isCatalog) &&
      p.name === product.name
    );
    const isOutOfStockInStore = (officialItem && officialItem.quantity <= 0);
    if (isOutOfStockInStore) {
      suggestedPrice = parseFloat((product.price * 1.5).toFixed(2));
    }

    const price = suggestedPrice;
    let confirmMsg = `List ${product.name} on the Global Market for the automatic system price of $${price.toFixed(2)}?`;
    if (isOutOfStockInStore) {
      confirmMsg = `🔥 [SHORTAGE/HIGH DEMAND] This item is OUT OF STOCK in the official Item Stock!\nSystem recommended price has been boosted by 50%.\n\nList ${product.name} on the Global Market for the automatic price of $${price.toFixed(2)}?`;
    }

    if (confirm(confirmMsg)) {
      product.price = price;
      product.purpose = "For Sale";
      product.approved = true; // Automatically approved instantly!
      saveInventory();
      renderUserInventory();

      logActivity("🏷️ Listed Asset for Sale", {
        name: product.name,
        supplier: product.supplier,
        amountQty: `Listed for $${price.toFixed(2)} | Qty: ${product.quantity}`,
      });
      alert(`Success! ${product.name} has been listed on the marketplace! It is now instantly visible in the Global Market.`);
    }
  };

  // ── Market helpers ──────────────────────────────────────────────
  const CONDITIONS = ["New", "Like New", "Good", "Fair"];
  const COND_CLASS = {
    New: "cond-new",
    "Like New": "cond-likenew",
    Good: "cond-good",
    Fair: "cond-fair",
  };
  const COND_EMOJI = { New: "✨", "Like New": "👌", Good: "👍", Fair: "🔄" };

  // Build sales map from audit logs: { itemName -> totalQtySold }
  function buildSalesMap() {
    const logs = JSON.parse(localStorage.getItem("activityLogs") || "[]");
    const map = {};
    logs.forEach((log) => {
      if (!log.action.includes("Sold")) return;
      const key = log.itemName;
      // Parse qty from amountQty string e.g. "Qty Sold: 3 | ..."
      const match = log.amountQty.match(/Qty(?:\s*Sold)?:\s*(\d+)/i);
      const qty = match ? parseInt(match[1]) : 1;
      map[key] = (map[key] || 0) + qty;
    });
    return map;
  }

  // Compute star rating from total units sold:
  // 0 sold = 3.0, 1-4 = 3.5, 5-9 = 4.0, 10-19 = 4.5, 20+ = 5.0
  function salesToRating(totalSold) {
    if (totalSold >= 20) return "5.0";
    if (totalSold >= 10) return "4.5";
    if (totalSold >= 5) return "4.0";
    if (totalSold >= 1) return "3.5";
    return "3.0";
  }

  // Get CSS category class based on category name
  function getCategoryClass(cat) {
    if (!cat) return "cat-peripheral";
    const c = cat.toLowerCase();

    // Core Components
    if (c.includes("cpu") || c.includes("processor")) return "cat-cpu";
    if (c.includes("gpu") || c.includes("graphic")) return "cat-gpu";
    if (c.includes("ram") || c.includes("memory")) return "cat-ram";
    if (c.includes("motherboard")) return "cat-motherboard";
    if (c.includes("psu") || c.includes("power supply")) return "cat-psu";
    if (c.includes("case")) return "cat-case";

    // Cooling Devices
    if (c.includes("cpu cooler")) return "cat-cpu-cooler";
    if (c.includes("fan") || c.includes("cooling") || c.includes("cooler")) return "cat-cooling";

    // Storage Devices
    if (c.includes("m.2 nvme ssd") || (c.includes("nvme") && c.includes("m.2"))) return "cat-nvme-ssd";
    if (c.includes("sata ssd")) return "cat-sata-ssd";
    if (c.includes("hdd") || c.includes("hard drive")) return "cat-hdd";
    if (c.includes("ssd")) return "cat-ssd";
    if (c.includes("storage")) return "cat-storage";

    // Peripherals
    if (c.includes("monitor")) return "cat-monitor";
    if (c.includes("keyboard")) return "cat-keyboard";
    if (c.includes("mouse") || c.includes("mice")) return "cat-mouse";
    if (c.includes("headset") || c.includes("headphone")) return "cat-headset";
    if (c.includes("speaker")) return "cat-speaker";

    // Accessories / Others
    if (c.includes("network")) return "cat-network";
    if (c.includes("thermal paste")) return "cat-thermal-paste";
    if (c.includes("cable") || c.includes("adapter")) return "cat-cable-adapter";

    return "cat-peripheral";
  }

  // Enrich each product with extra market fields if missing
  function enrichProduct(p, salesMap) {
    if (!p.condition)
      p.condition = CONDITIONS[Math.floor(Math.random() * CONDITIONS.length)];
    if (!p.listedDate)
      p.listedDate = new Date(
        Date.now() - Math.random() * 30 * 86400000,
      ).toISOString();
    // Rating is always recomputed from sales
    const activeMap = salesMap || buildSalesMap();
    p.rating = salesToRating(activeMap[p.name] || 0);
    p.totalSold = activeMap[p.name] || 0;
    return p;
  }

  function starsHtml(rating, totalSold) {
    const r = parseFloat(rating);
    const full = Math.floor(r);
    const half = r - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    const soldTxt =
      totalSold > 0
        ? `<br><small style="color:#f39c12;opacity:.8;">${totalSold} sold</small>`
        : `<br><small style="opacity:.35;">No sales</small>`;
    return `<span class="star-rating">${"★".repeat(full)}${half ? "½" : ""}${"☆".repeat(empty)}</span> <small style="opacity:.6;">${rating}</small>${soldTxt}`;
  }

  function statusBadge(qty) {
    if (qty === 0)
      return `<span class="status-badge status-out">🔴 Out of Stock</span>`;
    if (qty < 10)
      return `<span class="status-badge status-low">🟡 Low Stock</span>`;
    return `<span class="status-badge status-high">🟢 In Stock</span>`;
  }

  function relativeDate(iso) {
    const diff = Math.floor((Date.now() - new Date(iso)) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    return diff + "d ago";
  }

  // Cart state
  let cart = JSON.parse(localStorage.getItem("myapp_cart") || "[]");
  function saveCart() {
    localStorage.setItem("myapp_cart", JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const total = cart.reduce((s, c) => s + c.qty, 0);
    const badge = document.getElementById("cart-float-badge");
    const btn = document.getElementById("cart-float-btn");
    if (!btn) return;
    const isAdmin = localStorage.getItem("isAdminSession") === "true";
    btn.style.display = (total > 0 && !isAdmin) ? "flex" : "none";
    if (badge) badge.textContent = total;
  }

  // Favorites state
  let favorites = JSON.parse(localStorage.getItem("myapp_favs") || "[]");
  function saveFavs() {
    localStorage.setItem("myapp_favs", JSON.stringify(favorites));
  }

  // Render Market View
  window.renderMarket = function () {
    const marketGrid = document.getElementById("market-grid");
    if (!marketGrid) return;

    // Load fresh data
    inventory = JSON.parse(localStorage.getItem("inventory")) || [];

    const searchTerm =
      document.getElementById("market-search")?.value.toLowerCase() || "";
    const filterCat =
      document.getElementById("market-filter-cat")?.value || "all";
    const sortBy =
      document.getElementById("market-filter-sort")?.value || "default";
    const filterCond =
      document.getElementById("market-filter-cond")?.value || "all";
    const currentUser = localStorage.getItem("currentUser") || "Unknown";

    // Seller search (supports "name", "#id", or "name #id")
    const sellerRaw =
      document.getElementById("market-seller-search")?.value.trim() || "";
    const sellerQ = sellerRaw.toLowerCase();

    // Enrich & filter — own items are INCLUDED (shown as My Listing)
    const salesMap = buildSalesMap();
    let items = inventory.map(p => enrichProduct(p, salesMap)).filter((p) => {
      // Exclude admin-added products (owner is System or contains "Admin") from the Global Market
      const isAdminProduct = p.owner === "System" || (p.owner && p.owner.includes("Admin"));
      if (isAdminProduct) return false;

      if (p.quantity <= 0) return false;
      if (!p.approved) return false;
      if (p.purpose === "To Keep") return false;
      if (filterCat !== "all" && p.category !== filterCat) return false;
      if (filterCond !== "all" && p.condition !== filterCond) return false;
      if (
        searchTerm &&
        !p.name.toLowerCase().includes(searchTerm) &&
        !p.category.toLowerCase().includes(searchTerm) &&
        !(p.owner || "").toLowerCase().includes(searchTerm)
      )
        return false;
      // Seller search
      if (sellerQ) {
        const ownerL = (p.owner || "").toLowerCase();
        const sid = String(p.sellerId || "");
        if (sellerQ.includes("#")) {
          const parts = sellerQ.split("#");
          const namePart = parts[0].trim();
          const idPart = parts[1]?.trim() || "";
          if (namePart && !ownerL.includes(namePart)) return false;
          if (idPart && !sid.includes(idPart)) return false;
        } else {
          if (!ownerL.includes(sellerQ) && !sid.includes(sellerQ)) return false;
        }
      }
      return true;
    });

    // Sort
    if (sortBy === "price-asc") items.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") items.sort((a, b) => b.price - a.price);
    else if (sortBy === "stock-asc")
      items.sort((a, b) => a.quantity - b.quantity);
    else if (sortBy === "stock-desc")
      items.sort((a, b) => b.quantity - a.quantity);
    else if (sortBy === "newest")
      items.sort((a, b) => new Date(b.listedDate) - new Date(a.listedDate));

    // Market Stats
    const allMarket = inventory.filter(
      (p) =>
        p.approved &&
        p.purpose !== "To Keep" &&
        p.quantity > 0,
    );
    const sellers = [...new Set(allMarket.map((p) => p.owner))].length;

    // Total sales revenue from activity logs
    const allLogs = JSON.parse(localStorage.getItem("activityLogs") || "[]");
    let totalRevenue = 0;
    allLogs.forEach((l) => {
      if (!l.action.includes("Bought from Market")) return;
      const m = l.amountQty.match(/Total:\s*\$([0-9.]+)/i);
      if (m) totalRevenue += parseFloat(m[1]);
    });

    const totalEl = document.getElementById("mstat-total");
    if (totalEl) totalEl.textContent = allMarket.length;
    const sellersEl = document.getElementById("mstat-sellers");
    if (sellersEl) sellersEl.textContent = sellers;
    const salesEl = document.getElementById("mstat-sales");
    if (salesEl)
      salesEl.textContent =
        "$" +
        totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 });

    // Featured — sorted by most total units sold (from Admin Logs), then by stock
    const featuredEl = document.getElementById("market-featured");
    if (featuredEl) {
      const featured = [...allMarket]
        .map((p) => ({ ...p, totalSold: salesMap[p.name] || 0 }))
        .sort((a, b) => b.totalSold - a.totalSold || b.quantity - a.quantity)
        .slice(0, 5);

      featuredEl.innerHTML = featured.length
        ? featured
          .map((p, i) => {
            const rank = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"][i];
            const rating = salesToRating(p.totalSold);
            const soldLabel =
              p.totalSold > 0
                ? `<div style="font-size:.7rem;color:#f39c12;margin-top:3px;">${p.totalSold} sold</div>`
                : `<div style="font-size:.7rem;color:rgba(255,255,255,.35);margin-top:3px;">No sales yet</div>`;
            const catClass = getCategoryClass(p.category);
            return `
              <div class="featured-card ${catClass} feat-rank-${i + 1}" onclick="openMarketDetail(${p.id})">
                <span class="featured-badge">${rank} Top Seller</span>
                <div class="featured-name">${p.name}</div>
                <div class="featured-price">$${parseFloat(p.price).toFixed(2)}</div>
                <div style="font-size:.72rem;color:rgba(255,255,255,.45);">by ${p.owner || "System"}</div>
                ${soldLabel}
                <div style="margin-top:4px;font-size:.75rem;color:#f39c12;">${"★".repeat(Math.floor(parseFloat(rating)))}${parseFloat(rating) % 1 >= 0.5 ? "½" : ""} ${rating}</div>
              </div>`;
          })
          .join("")
        : `<p style="opacity:.4;font-size:.85rem;">No featured items yet.</p>`;
    }

    // Grid rendering
    marketGrid.innerHTML = "";
    if (items.length === 0) {
      marketGrid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding:60px 40px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; color:rgba(255,255,255,0.45); font-size:1rem; font-family:'Outfit',sans-serif;">❌ Walang nahanap na PC parts sa tindahan. Subukang baguhin ang filter o keyword!</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    items.forEach((p) => {
      const isFav = favorites.includes(p.id);
      const isOwn = p.owner === currentUser;
      const sellerId = p.sellerId
        ? ` <span style="color:rgba(255,159,67,.6);font-size:.72rem;">#${p.sellerId}</span>`
        : "";
      const catClass = getCategoryClass(p.category);

      const card = document.createElement("div");
      card.className = `mkt-card ${catClass}`;

      card.innerHTML = `
        <div class="mkt-card-header">
          <span class="mkt-card-cat-badge font-bold">${p.category}</span>
          <span class="mkt-card-cond-badge ${COND_CLASS[p.condition] || "cond-good"} font-bold">
            ${COND_EMOJI[p.condition] || ""} ${p.condition}
          </span>
        </div>
        <div class="mkt-card-icon-container" style="height: 110px; display: flex; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.18); border-radius: 12px; margin: 12px 0; border: 1px solid rgba(255, 255, 255, 0.05); position: relative; overflow: hidden;">
          <div class="mkt-card-icon-wrapper">
            ${getStaticIconHtml(p.category)}
          </div>
        </div>

        <h3 class="mkt-card-title font-bold" title="${p.name}">${p.category} ${p.name} (Qty: ${p.quantity})</h3>
        
        <div class="mkt-card-meta">
          <span class="mkt-card-seller" style="cursor: pointer; color: #4facfe; text-decoration: underline;" onclick="window.openUserProfile('${p.owner || 'System'}')" title="Click to view seller profile">👤 ${p.owner || "System"}${sellerId}</span>
          <span class="mkt-card-time">🕒 ${relativeDate(p.listedDate)}</span>
        </div>
        
        <p class="mkt-card-desc" title="${p.description || ""}">${p.description || "High quality desktop hardware catalog item listed on the global market."}</p>
        
        <div class="mkt-card-pricing-row">
          <div class="mkt-card-price-block">
            <span class="mkt-card-price-lbl">PRICE</span>
            <span class="mkt-card-price-val">$${parseFloat(p.price).toFixed(2)}</span>
          </div>
          <div class="mkt-card-stock-block">
            <div class="mkt-card-stock-status">${statusBadge(p.quantity)}</div>
            <div class="mkt-card-rating">${starsHtml(p.rating, p.totalSold)}</div>
          </div>
        </div>
        
        <div class="mkt-card-actions">
          <div class="mkt-card-row-1">
            <button class="mkt-card-btn btn-view" onclick="openMarketDetail(${p.id})">🔍 VIEW</button>
            ${isAdminSession || isOwn || p.isSeed
          ? ""
          : `<button class="mkt-card-btn btn-cart" onclick="addToCart(${p.id})">＋ CART</button>`
        }
          </div>
          ${isAdminSession
          ? `<div class="mkt-card-own-badge" style="background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.08);">Admin View Only</div>`
          : isOwn
            ? `<div class="mkt-card-own-badge">Your Listing</div>`
            : p.isSeed
              ? `<div class="mkt-card-own-badge" style="background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.08);">System Stock</div>`
              : `<button class="mkt-card-btn btn-buy-now" onclick="openBuyModal(${p.id})">⚡ BUY NOW</button>`
        }
        </div>
      `;
      fragment.appendChild(card);
    });
    marketGrid.appendChild(fragment);

    saveInventory();
    updateCartBadge();
  };

  // Market filter/search listeners
  [
    "market-search",
    "market-filter-cat",
    "market-filter-sort",
    "market-filter-cond",
    "market-seller-search",
  ].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", renderMarket);
    document.getElementById(id)?.addEventListener("change", renderMarket);
  });

  // ── Admin Storefront Renderer for Users & Admin ────────────────────
  window.renderAdminStore = function () {
    const adminStoreGrid = document.getElementById("admin-store-grid");
    const adminStoreFeatured = document.getElementById("admin-store-featured");
    if (!adminStoreGrid) return;
    adminStoreGrid.innerHTML = "";
    if (adminStoreFeatured) adminStoreFeatured.innerHTML = "";

    // Load fresh data
    inventory = JSON.parse(localStorage.getItem("inventory")) || [];

    // Calculate count of items per category in official stock
    const officialCatCounts = {};
    inventory.forEach(p => {
      const isOfficial = p.owner === "System" || (p.owner && p.owner.includes("Admin")) || p.isSeed || p.isCatalog;
      if (!isOfficial || !p.approved || p.purpose === "To Keep") return;
      const cat = p.category;
      if (cat) {
        officialCatCounts[cat] = (officialCatCounts[cat] || 0) + 1;
      }
    });

    // Dynamically update option labels in `#admin-store-filter-cat`
    const catSelect = document.getElementById("admin-store-filter-cat");
    if (catSelect) {
      if (!catSelect.dataset.labelsInit) {
        Array.from(catSelect.options).forEach(opt => {
          opt.dataset.originalText = opt.textContent;
        });
        catSelect.dataset.labelsInit = "true";
      }
      Array.from(catSelect.options).forEach(opt => {
        const val = opt.value;
        const origText = opt.dataset.originalText || opt.textContent;
        if (val === "all") {
          opt.textContent = origText;
        } else {
          const count = officialCatCounts[val] || 0;
          opt.textContent = `${origText} (${count} items/brands)`;
        }
      });
    }

    const searchTerm = document.getElementById("admin-store-search")?.value.trim().toLowerCase() || "";
    const filterCat = document.getElementById("admin-store-filter-cat")?.value || "all";
    const filterSort = document.getElementById("admin-store-filter-sort")?.value || "default";
    const isAdminSession = localStorage.getItem("isAdminSession") === "true";

    const titleLabel = document.getElementById("admin-store-title-label");
    const titleIcon = document.getElementById("admin-store-title-icon");
    const subtitle = document.getElementById("admin-store-subtitle");
    const addStoreBtn = document.getElementById("admin-store-add-btn");

    const salesCardEl = document.getElementById("admin-store-sales-card");
    const statsGridEl = salesCardEl ? salesCardEl.parentElement : null;

    if (isAdminSession) {
      if (titleLabel) titleLabel.textContent = "Admin Store";
      if (subtitle) subtitle.textContent = "Manage, adjust stock, and list computer hardware in the official store.";
      if (addStoreBtn) addStoreBtn.classList.remove("hidden");
      if (salesCardEl) salesCardEl.style.display = "";
      if (statsGridEl) statsGridEl.style.gridTemplateColumns = "repeat(4, 1fr)";
    } else {
      if (titleLabel) titleLabel.textContent = "Item Stock";
      if (subtitle) subtitle.textContent = "Purchase certified high-performance computer parts directly from the official stock inventory.";
      if (addStoreBtn) addStoreBtn.classList.add("hidden");
      if (salesCardEl) salesCardEl.style.display = "none";
      if (statsGridEl) statsGridEl.style.gridTemplateColumns = "repeat(3, 1fr)";
    }

    const salesMap = buildSalesMap();
    let items = inventory.map(p => enrichProduct(p, salesMap)).filter((p) => {
      // Must be owned by System / Admin or isSeed/isCatalog
      const isOfficial = p.owner === "System" || (p.owner && p.owner.includes("Admin")) || p.isSeed || p.isCatalog;
      if (!isOfficial) return false;
      if (!p.approved) return false;
      if (p.purpose === "To Keep") return false;

      // Keep out-of-stock items visible for all users in Item Stock so they are aware of catalog inventory


      // Filter by category
      if (filterCat !== "all" && p.category !== filterCat) return false;

      // Search filter — Admin searches across name, category, description, AND supplier (including out-of-stock)
      if (searchTerm) {
        const nameMatch = p.name.toLowerCase().includes(searchTerm);
        const catMatch = p.category.toLowerCase().includes(searchTerm);
        const descMatch = (p.description || "").toLowerCase().includes(searchTerm);
        const supplierMatch = (p.supplier || "").toLowerCase().includes(searchTerm);
        if (!nameMatch && !catMatch && !descMatch && !supplierMatch) return false;
      }

      return true;
    });

    // Handle Sorting
    if (filterSort === "price-asc") items.sort((a, b) => a.price - b.price);
    else if (filterSort === "price-desc") items.sort((a, b) => b.price - a.price);
    else if (filterSort === "stock-asc") items.sort((a, b) => a.quantity - b.quantity);
    else if (filterSort === "stock-desc") items.sort((a, b) => b.quantity - a.quantity);
    else if (filterSort === "newest") items.sort((a, b) => b.id - a.id);

    // Update Stats
    const totalCountEl = document.getElementById("admin-store-total-count");
    if (totalCountEl) totalCountEl.textContent = items.length;

    const suppliersCountEl = document.getElementById("admin-store-suppliers-count");
    const uniqueSuppliers = new Set(items.map(i => i.supplier).filter(Boolean));
    if (suppliersCountEl) suppliersCountEl.textContent = uniqueSuppliers.size || 12;

    const totalValueEl = document.getElementById("admin-store-value");
    if (totalValueEl) {
      const totalVal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      totalValueEl.textContent = `$${totalVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    const totalSalesEl = document.getElementById("admin-store-total-sales");
    if (totalSalesEl) {
      const allPurchases = JSON.parse(localStorage.getItem("purchases") || "[]");
      const totalSales = allPurchases.reduce((acc, p) => acc + (p.price || 0) * (p.qty || 1), 0);
      totalSalesEl.textContent = `$${totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    // Render Featured items (top 5 highest rated or random)
    if (adminStoreFeatured && items.length > 0) {
      const featuredItems = [...items].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 5);
      const featFragment = document.createDocumentFragment();
      featuredItems.forEach((p, i) => {
        const rank = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"][i];
        const catClass = getCategoryClass(p.category);
        const featCard = document.createElement("div");
        featCard.className = `featured-card ${catClass} feat-rank-${i + 1}`;
        featCard.onclick = () => openMarketDetail(p.id);

        featCard.innerHTML = `
          <span class="featured-badge">${rank} Featured Stock</span>
          <div class="featured-name" style="margin-top: 24px;">${p.name}</div>
          <div class="featured-price">$${parseFloat(p.price).toFixed(2)}</div>
          <div style="font-size:.72rem;color:rgba(255,255,255,.45);">Official Stock</div>
          <div style="margin-top:4px;font-size:.75rem;color:#f39c12;">★ 5.0</div>
        `;
        featFragment.appendChild(featCard);
      });
      adminStoreFeatured.appendChild(featFragment);
    }

    if (items.length === 0) {
      adminStoreGrid.innerHTML = `
        <div class="no-items-placeholder" style="grid-column: 1/-1; text-align: center; padding: 40px; color: rgba(255,255,255,0.4);">
          <div style="font-size: 2.5rem; margin-bottom: 10px;">🏪</div>
          <h3>No official items found</h3>
          <p>Official stock catalog parts will show here once Admin enables them.</p>
        </div>
      `;
      return;
    }

    const adminFragment = document.createDocumentFragment();
    items.forEach((p) => {
      const catClass = getCategoryClass(p.category);
      const card = document.createElement("div");
      card.className = `mkt-card ${catClass} select-none`;
      card.setAttribute("data-id", p.id);

      const isOut = p.quantity <= 0;
      if (isOut) card.classList.add("card-out");

      // Star ratings helper
      const full = Math.floor(p.rating || 5);
      const half = (p.rating || 5) % 1 >= 0.5 ? 1 : 0;
      const empty = 5 - full - half;
      const starsHtml = `<span class="star-rating">${"★".repeat(full)}${half ? "½" : ""}${"☆".repeat(empty)}</span> <small style="opacity:.6;">${p.rating || 5.0}</small>`;

      // Status badge helper
      let statusBadge = `<span class="status-badge status-high">🟢 In Stock</span>`;
      if (p.quantity === 0) {
        statusBadge = `<span class="status-badge status-out">🔴 Out of Stock</span>`;
      } else if (p.quantity < 10) {
        statusBadge = `<span class="status-badge status-low">Low Stock</span>`;
      }

      card.innerHTML = `
        <div class="mkt-card-header">
          <span class="mkt-card-cat-badge font-bold">${p.category}</span>
          <span class="mkt-card-cond-badge cond-new font-bold" style="background: rgba(0, 242, 254, 0.15); color: #00f2fe; border: 1px solid rgba(0, 242, 254, 0.3); text-shadow: 0 0 8px rgba(0, 242, 254, 0.5);">
            ✨ Official Stock
          </span>
        </div>
        <div class="mkt-card-icon-container" style="height: 110px; display: flex; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.18); border-radius: 12px; margin: 12px 0; border: 1px solid rgba(255, 255, 255, 0.05); position: relative; overflow: hidden;">
          <div class="mkt-card-icon-wrapper">
            ${getStaticIconHtml(p.category)}
          </div>
        </div>

        <h3 class="mkt-card-title font-bold" title="${p.name}">${p.category} ${p.name} (Qty: ${p.quantity})</h3>
        
        <div class="mkt-card-meta">
          <span class="mkt-card-seller" style="cursor: pointer; color: #ff9f43; text-decoration: underline;" onclick="window.openUserProfile('Admin Richard')" title="Click to view administrator profile">👤 Administrator</span>
          <span class="mkt-card-time" style="font-size:0.75rem; opacity:0.6;">🛡️ Certified Official Parts</span>
        </div>
        
        <p class="mkt-card-desc" title="${p.description || ""}">${p.description || "Official high-performance desktop hardware certified and supplied directly by System."}</p>
        
        <div class="mkt-card-pricing-row">
          <div class="mkt-card-price-block">
            <span class="mkt-card-price-lbl">PRICE</span>
            <span class="mkt-card-price-val">$${parseFloat(p.price).toFixed(2)}</span>
          </div>
          <div class="mkt-card-stock-block">
            <div class="mkt-card-stock-status">${statusBadge}</div>
            <div class="mkt-card-rating">${starsHtml}</div>
          </div>
        </div>
        
        <div class="mkt-card-actions">
          <div class="mkt-card-row-1">
            <button class="mkt-card-btn btn-view" onclick="openMarketDetail(${p.id})">🔍 VIEW DETAILS</button>
            ${isAdminSession || p.quantity <= 0
          ? ""
          : `<button class="mkt-card-btn btn-cart" onclick="addToCart(${p.id})">＋ CART</button>`
        }
          </div>
          ${isAdminSession
          ? `<button class="mkt-card-btn btn-edit-product" onclick="editProduct(${p.id})" style="background: linear-gradient(135deg, #a855f7 0%, #00f2fe 100%); color: white; border: none; border-radius: 8px; font-weight: bold; width: 100%; margin-top: 8px; padding: 10px; cursor: pointer; text-shadow: 0 0 10px rgba(0, 242, 254, 0.5);">✏️ EDIT STOCK</button>`
          : p.quantity <= 0
            ? `<div class="mkt-card-own-badge" style="background: rgba(231, 76, 60, 0.12); color: #ff7675; border: 1px solid rgba(231, 76, 60, 0.25);">Out of Stock</div>`
            : `<button class="mkt-card-btn btn-buy-now" onclick="openBuyModal(${p.id})">⚡ BUY NOW</button>`
        }
        </div>
      `;
      adminFragment.appendChild(card);
    });
    adminStoreGrid.appendChild(adminFragment);
  };

  // Admin Store filters listeners
  document.getElementById("admin-store-search")?.addEventListener("input", window.renderAdminStore);
  document.getElementById("admin-store-filter-cat")?.addEventListener("change", window.renderAdminStore);
  document.getElementById("admin-store-filter-sort")?.addEventListener("change", window.renderAdminStore);
  document.getElementById("admin-store-add-btn")?.addEventListener("click", () => {
    const addProductBtn = document.getElementById("add-product-btn");
    if (addProductBtn) addProductBtn.click();
  });

  // ── Profile Renderer ──────────────────────────────────────────────
  function renderProfile() {
    const container = document.getElementById("profile-content");
    if (!container) return;
    const currentUser = localStorage.getItem("currentUser") || "Unknown";
    const sellerId = localStorage.getItem("userPublicId") || "----";
    const inv = JSON.parse(localStorage.getItem("inventory") || "[]");
    const myItems = inv.filter((p) => p.owner === currentUser);
    const approved = myItems.filter((p) => p.approved).length;
    const pending = myItems.filter((p) => !p.approved).length;
    const forSale = myItems.filter((p) => p.purpose === "For Sale").length;
    const toKeep = myItems.filter((p) => p.purpose === "To Keep").length;

    const savedProfileImg = localStorage.getItem(`profile_pic_${currentUser}`) || "";
    // Fetch registered GCash if profileInfo.gcash doesn't exist yet
    const usersDb = JSON.parse(localStorage.getItem("users") || "{}");
    let registeredGcash = "N/A";
    for (const key in usersDb) {
      if (usersDb[key].name === currentUser) {
        registeredGcash = usersDb[key].gcash || "N/A";
        break;
      }
    }

    const profileInfo = JSON.parse(localStorage.getItem("profile_info_" + currentUser)) || {
      fullName: currentUser,
      gmail: currentUser.toLowerCase().replace(/\s+/g, "") + "@gmail.com",
      phone: "+63 900 000 0000",
      location: "Manila, Philippines",
      gcash: registeredGcash
    };

    if (!profileInfo.gcash) {
      profileInfo.gcash = registeredGcash;
    }

    const lastLogin = localStorage.getItem(`last_login_${currentUser}`) || "";
    const lastLogout = localStorage.getItem(`last_logout_${currentUser}`) || "";

    const formatSessionDate = (isoString) => {
      if (!isoString) return "No record yet";
      const date = new Date(isoString);
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    };

    const formatSessionTimeOnly = (isoString) => {
      if (!isoString) return "N/A";
      const date = new Date(isoString);
      return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    };

    const loginDate = formatSessionDate(lastLogin);
    const loginTime = formatSessionTimeOnly(lastLogin);
    const logoutDate = formatSessionDate(lastLogout);
    const logoutTime = formatSessionTimeOnly(lastLogout);

    // Build Connection History logs (Glow Capsules)
    const sessionLogs = JSON.parse(localStorage.getItem(`session_history_${currentUser}`)) || [];
    let sessionRows = "";
    if (sessionLogs.length === 0) {
      sessionRows = `
        <div style="text-align:center; padding: 30px; color: rgba(255,255,255,0.4); background: rgba(255,255,255,0.01); border: 1px dashed rgba(255,255,255,0.08); border-radius: 12px;">
          No session history logs recorded yet.
        </div>`;
    } else {
      sessionLogs.forEach((log, index) => {
        const date = new Date(log.time);
        const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
        const formattedTime = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

        const isLogin = log.type === "Login";
        const accentColor = isLogin ? "#2ecc71" : "#e74c3c";
        const logIcon = isLogin ? "🟢" : "🔴";
        const badgeLabel = isLogin ? "Login Event" : "Logout Event";

        const rowDelay = Math.min(0.4 + index * 0.05, 1.2);
        sessionRows += `
          <div class="profile-pill-capsule profile-row-anim" style="animation-delay: ${rowDelay}s; display: flex; justify-content: space-between; align-items: center; padding: 12px 18px; margin-bottom: 8px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-left: 3px solid ${accentColor}; border-radius: 12px; transition: all 0.3s ease; box-shadow: inset 0 1px 0 rgba(255,255,255,0.01);" onmouseover="this.style.background='rgba(255,255,255,0.05)'; this.style.transform='translateX(4px)'" onmouseout="this.style.background='rgba(255,255,255,0.02)'; this.style.transform='translateX(0)'">
            <div style="display: flex; align-items: center; gap: 12px;">
              <span style="font-size: 1.1rem; filter: drop-shadow(0 0 4px ${accentColor});">${logIcon}</span>
              <div>
                <div style="font-weight: 700; color: white; font-size: 0.9rem;">${badgeLabel}</div>
                <div style="font-size: 0.75rem; color: rgba(255,255,255,0.4); margin-top: 2px;">Session Status Synced</div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 14px;">
              <div style="text-align: right;">
                <div style="font-weight: 600; color: white; font-size: 0.85rem;">${formattedDate}</div>
                <div style="font-size: 0.72rem; color: ${accentColor}; font-family: monospace; margin-top: 2px; font-weight: bold;">${formattedTime}</div>
              </div>
              <button onclick="window.deleteSessionLog(${index})" style="background: transparent; border: none; color: #ff7675; cursor: pointer; font-size: 0.95rem; padding: 4px 8px; border-radius: 6px; display: flex; align-items: center; justify-content: center; transition: background-color 0.2s;" onmouseover="this.style.backgroundColor='rgba(231,76,60,0.15)'" onmouseout="this.style.backgroundColor='transparent'" title="Delete Log Entry">
                🗑️
              </button>
            </div>
          </div>
        `;
      });
    }

    // Compute Sales
    const allLogs = JSON.parse(localStorage.getItem("activityLogs") || "[]");
    let myTotalEarnings = 0;
    let myItemsSold = 0;
    const mySalesLogs = [];

    allLogs.forEach((l) => {
      if (!l.action.includes("Bought from Market")) return;
      const sellerMatch = l.amountQty.match(/Seller:\s*([^|]+)/i);
      if (sellerMatch && sellerMatch[1].trim() === currentUser) {
        const qtyMatch = l.amountQty.match(/Qty:\s*(\d+)/i);
        const totalMatch = l.amountQty.match(/Total:\s*\$([0-9.]+)/i);

        const qty = qtyMatch ? parseInt(qtyMatch[1]) : 1;
        const total = totalMatch ? parseFloat(totalMatch[1]) : 0;

        myTotalEarnings += total;
        myItemsSold += qty;

        mySalesLogs.push({
          date: new Date(l.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          itemName: l.itemName || "N/A",
          qty: qty,
          total: total,
          buyer: l.user || "Unknown"
        });
      }
    });

    let salesRows = "";
    if (mySalesLogs.length === 0) {
      salesRows = `<tr><td colspan="5" style="text-align:center;padding:20px;opacity:.5;">No sales yet.</td></tr>`;
    } else {
      mySalesLogs.forEach((s, index) => {
        const rowDelay = Math.min(0.35 + index * 0.05, 1.2);
        salesRows += `
          <tr class="profile-row-anim" style="animation-delay: ${rowDelay}s;">
            <td style="font-size:.78rem;opacity:.65;">${s.date}</td>
            <td><strong>${s.itemName}</strong></td>
            <td style="color:#4facfe;">${s.buyer}</td>
            <td style="text-align:center;font-weight:600;">${s.qty}</td>
            <td style="color:#96c93d;font-weight:700;">$${s.total.toFixed(2)}</td>
          </tr>
        `;
      });
    }

    const isAdmin = currentUser === "Admin Richard" || localStorage.getItem("isAdminSession") === "true";

    const roleBadge = isAdmin
      ? `<span style="background:rgba(255,79,79,0.15);color:#ff4f4f;padding:2px 8px;border-radius:20px;font-size:0.68rem;font-weight:700;border:1px solid rgba(255,79,79,0.25);">SYS ADMIN</span>`
      : `<span style="background:rgba(79,172,254,0.15);color:#00f2fe;padding:2px 8px;border-radius:20px;font-size:0.68rem;font-weight:700;border:1px solid rgba(79,172,254,0.25);">PRO SELLER</span>`;

    const adminBadgeOrSellerId = isAdmin
      ? `<div style="text-align:center;padding:16px 24px;background:linear-gradient(135deg, rgba(255,79,79,0.12), rgba(255,79,79,0.03));border:1px solid rgba(255,79,79,0.25);border-radius:18px;box-shadow:0 0 20px rgba(255,79,79,0.08);flex-shrink:0;">
            <div style="color:#ff4f4f;font-size:1.5rem;font-weight:900;letter-spacing:1px;font-family:'Outfit',sans-serif;text-transform:uppercase;">MASTER</div>
            <div style="color:rgba(255,255,255,.6);font-size:.72rem;margin-top:4px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">System Role</div>
          </div>`
      : `<div style="text-align:center;padding:16px 24px;background:linear-gradient(135deg, rgba(255,159,67,0.12), rgba(255,159,67,0.03));border:1px solid rgba(255,159,67,0.25);border-radius:18px;box-shadow:0 0 20px rgba(255,159,67,0.08);flex-shrink:0;">
            <div style="color:#ff9f43;font-size:1.75rem;font-weight:900;letter-spacing:1px;font-family:'Outfit',sans-serif;">#${sellerId}</div>
            <div style="color:rgba(255,255,255,.6);font-size:.72rem;margin-top:4px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Seller ID</div>
          </div>`;

    let statCardsHtml = "";
    if (isAdmin) {
      const usersDbForStats = JSON.parse(localStorage.getItem("users") || "{}");
      const adminTotalUsers = Object.keys(usersDbForStats).length;
      const invForStats = JSON.parse(localStorage.getItem("inventory") || "[]");
      const adminTotalProducts = invForStats.length;
      const allPurchasesForStats = JSON.parse(localStorage.getItem("purchases") || "[]");
      const adminTotalSalesCount = allPurchasesForStats.length;
      const adminTotalSystemEarnings = allPurchasesForStats.reduce((acc, p) => acc + (p.price || 0) * (p.qty || 1), 0);

      statCardsHtml = ``;
    } else {
      statCardsHtml = `
        <!-- Sales stat cards (new) -->
        <div class="dashboard-card profile-stat-card" style="text-align:center;background:linear-gradient(135deg, rgba(46,204,113,0.15), rgba(46,204,113,0.02));border-color:rgba(46,204,113,0.3);border-left:4px solid #2ecc71;box-shadow:0 12px 30px -10px rgba(46,204,113,0.2); animation-delay: 0.05s;">
          <h3 style="color:#2ecc71;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;font-family:'Outfit',sans-serif;font-size:1.05rem;">💰 Total Earnings</h3>
          <p class="stat-num" style="color:#2ecc71 !important;font-size:2.3rem;font-family:'Outfit',sans-serif;font-weight:800;text-shadow:0 0 10px rgba(46,204,113,0.25);margin-top:8px;">$${myTotalEarnings.toFixed(2)}</p>
        </div>
        <div class="dashboard-card profile-stat-card" style="text-align:center;background:linear-gradient(135deg, rgba(0,242,254,0.15), rgba(0,242,254,0.02));border-color:rgba(0,242,254,0.3);border-left:4px solid #00f2fe;box-shadow:0 12px 30px -10px rgba(0,242,254,0.2); animation-delay: 0.1s;">
          <h3 style="color:#00f2fe;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;font-family:'Outfit',sans-serif;font-size:1.05rem;">🛒 Items Sold</h3>
          <p class="stat-num" style="color:#00f2fe !important;font-size:2.3rem;font-family:'Outfit',sans-serif;font-weight:800;text-shadow:0 0 10px rgba(0,242,254,0.25);margin-top:8px;">${myItemsSold}</p>
        </div>      `;
    }

    let salesHistoryHtml = "";
    if (!isAdmin) {
      salesHistoryHtml = `
      <!-- My Sales History -->
      <div class="profile-history-card" style="grid-column: 1 / -1; width: 100%; margin-top:28px; background: rgba(255,255,255,0.01); border: 1px solid rgba(255,255,255,0.05); padding: 20px; border-radius: 20px; animation-delay: 0.35s; box-sizing: border-box;">
        <h2 style="font-size:1.2rem;margin-bottom:14px;font-family:'Outfit',sans-serif;font-weight:800;color:white;display:flex;align-items:center;gap:8px;">📊 My Sales History</h2>
        <div class="table-container" style="max-height: 300px; overflow-y: auto;">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Item</th>
                <th>Buyer</th>
                <th style="text-align:center;">Qty</th>
                <th>Total Earned</th>
              </tr>
            </thead>
            <tbody>
              ${salesRows}
            </tbody>
          </table>
        </div>
      </div>
      `;
    }

    container.innerHTML = `
      <style>
        /* 0. Centered Grid Layout for Profile Panel */
        #profile-content {
          display: grid !important;
          grid-template-columns: repeat(2, 1fr) !important;
          gap: 20px !important;
          max-width: 800px !important;
          margin: 24px auto 0 auto !important;
        }
        @media (max-width: 768px) {
          #profile-content {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }

        /* 1. Premium Glassmorphic Card Configurations */
        .profile-identity-card {
          transform-style: preserve-3d;
          perspective: 1000px;
          animation: profileFloat 8s ease-in-out infinite alternate;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .profile-identity-card:hover {
          border-color: rgba(0, 242, 254, 0.45) !important;
          box-shadow: 0 30px 60px rgba(0, 242, 254, 0.22) !important;
          transform: translateY(-4px) rotateX(1.5deg) rotateY(-0.8deg);
        }
        .profile-stat-card {
          transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          animation: profileCardEntrance 0.78s cubic-bezier(0.34, 1.56, 0.64, 1) both;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.04), rgba(0, 0, 0, 0.15)) !important;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }
        .profile-stat-card:hover {
          transform: translateY(-8px) scale(1.025);
          box-shadow: 0 18px 35px rgba(0, 242, 254, 0.18) !important;
        }
        .profile-details-card, .profile-history-card {
          transform-style: preserve-3d;
          perspective: 1000px;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          animation: profileCardEntrance 0.88s cubic-bezier(0.34, 1.56, 0.64, 1) both;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.03), rgba(0, 0, 0, 0.2)) !important;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
          border-radius: 18px !important;
          position: relative;
          overflow: hidden;
        }
        
        .profile-details-card::before, .profile-history-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
          transform: skewX(-20deg);
          transition: 0.5s;
          z-index: 0;
        }

        .profile-details-card:hover::before, .profile-history-card:hover::before {
          left: 150%;
        }

        .profile-details-card:hover {
          border-color: rgba(168, 85, 247, 0.45) !important;
          box-shadow: 0 25px 60px rgba(168, 85, 247, 0.22) !important;
          transform: translateY(-4px) rotateX(1deg) rotateY(-0.5deg);
        }
        
        .profile-history-card:hover {
          border-color: rgba(0, 242, 254, 0.35) !important;
          box-shadow: 0 25px 50px rgba(0, 242, 254, 0.18) !important;
          transform: translateY(-4px);
        }
        .profile-row-anim {
          animation: rowSlideIn 0.58s cubic-bezier(0.16, 1, 0.3, 1) both;
          opacity: 0;
        }

        /* 2. Premium Pill Capsule / Settings Row styling */
        .profile-pill-capsule {
          position: relative;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.02) !important;
          border: 1px solid rgba(255, 255, 255, 0.05) !important;
          border-radius: 12px !important;
          padding: 14px 18px !important;
          font-weight: 700 !important;
          font-size: 0.95rem !important;
          color: white !important;
          display: flex !important;
          align-items: center !important;
          gap: 12px !important;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1) !important;
        }
        
        .profile-pill-capsule:hover {
          transform: translateX(6px);
          background: rgba(255, 255, 255, 0.04) !important;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2) !important;
        }
        .profile-pill-capsule::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.04), transparent);
          background-size: 200% 100%;
          animation: pillShimmerSweep 8s infinite linear;
          pointer-events: none;
        }

        @keyframes pillShimmerSweep {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        /* 3. Avatar Cyber lock ring breathing glow keyframes */
        @keyframes avatarLockBreathing {
          0%, 100% {
            transform: rotate(0deg) scale(1);
            border-color: rgba(79, 172, 254, 0.5);
            box-shadow: 0 0 12px rgba(79, 172, 254, 0.15);
          }
          50% {
            transform: rotate(180deg) scale(1.03);
            border-color: rgba(168, 85, 247, 0.8);
            box-shadow: 0 0 25px rgba(168, 85, 247, 0.4);
          }
        }

        @keyframes rotateDashed {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes profileFloat {
          0% { transform: translateY(0px) rotate(0deg); }
          100% { transform: translateY(-7px) rotate(0.4deg); }
        }
        @keyframes profileCardEntrance {
          from {
            opacity: 0;
            transform: translateY(35px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      </style>

      <!-- Identity block with header banner and floating avatar -->
      <div class="dashboard-card profile-identity-card" style="grid-column:1/-1; display:flex; flex-direction:column; padding:0; background:linear-gradient(135deg, rgba(13,10,31,0.7), rgba(15,23,42,0.55)); border:1px solid rgba(255,255,255,0.08); box-shadow:0 20px 40px rgba(0,0,0,0.35); border-radius:20px; overflow:hidden; backdrop-filter:blur(10px);">
        <!-- Top Slogan/Header Banner -->
        <div style="position:relative; width:100%; height:110px; background:linear-gradient(135deg, #100b2e 0%, #06152b 100%); overflow:hidden; border-bottom:1px solid rgba(255,255,255,0.08);">
          <!-- Tech Grid overlay -->
          <div style="position:absolute; inset:0; opacity:0.12; background-image: linear-gradient(rgba(0, 242, 254, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 242, 254, 0.2) 1px, transparent 1px); background-size: 20px 20px;"></div>
          <!-- Animated glowing dots/accents -->
          <div style="position:absolute; top:-30px; left:25%; width:250px; height:70px; background:radial-gradient(circle, rgba(0,242,254,0.35) 0%, transparent 70%); filter:blur(25px);"></div>
          <div style="position:absolute; bottom:-40px; right:20%; width:280px; height:80px; background:radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%); filter:blur(30px);"></div>
          <!-- Corner Cyber Badge -->
          <div style="position:absolute; top:12px; right:16px; display:flex; align-items:center; gap:6px; background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.08); padding:6px 12px; border-radius:30px; font-size:0.65rem; color:#00f2fe; font-family:monospace; letter-spacing:1px; font-weight:700;">
            <span style="display:inline-block; width:6px; height:6px; background:#00f2fe; border-radius:50%; box-shadow:0 0 8px #00f2fe; animation:pulseGlow 1.5s infinite alternate;"></span> SECURE SYSTEM NODE
          </div>
        </div>

        <!-- Identity main info row (overlapping the banner) -->
        <div style="display:flex; align-items:center; gap:24px; padding:20px 26px 26px 26px; margin-top:-35px; position:relative; z-index:2; flex-wrap:wrap;">
          <div style="position:relative; width:90px; height:90px; display:flex; justify-content:center; align-items:center; flex-shrink:0;">
            <!-- Rotating Dashed Cyber Ring -->
            <div style="position:absolute; width:90px; height:90px; border:2px dashed rgba(0, 242, 254, 0.7); border-radius:50%; animation:avatarLockBreathing 6s ease-in-out infinite; box-shadow:0 0 18px rgba(0,242,254,0.2);"></div>
            <div title="Click to upload profile picture" onclick="document.getElementById('profile-upload-input').click()" style="position:relative; width:74px; height:74px; border-radius:50%; background:linear-gradient(135deg, #00f2fe, #a855f7); display:flex; align-items:center; justify-content:center; font-size:2.5rem; font-weight:900; color:white; cursor:pointer; overflow:hidden; border:3px solid #14102d; box-shadow:0 0 15px rgba(0, 242, 254, 0.3); transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.08)'" onmouseout="this.style.transform='scale(1)'">
              <img id="profile-img-preview" src="${savedProfileImg}" style="width:100%;height:100%;object-fit:cover;display:${savedProfileImg ? 'block' : 'none'};" alt="">
              <span id="profile-img-initial" style="display:${savedProfileImg ? 'none' : 'block'}; font-family:'Outfit',sans-serif;">${currentUser.charAt(0).toUpperCase()}</span>
              <div style="position:absolute; bottom:0; left:0; right:0; background:rgba(0,0,0,0.7); color:white; font-size:0.55rem; text-align:center; padding:3px 0; font-weight:800; letter-spacing:0.05em; font-family:'Outfit',sans-serif;">EDIT</div>
            </div>
          </div>
          <div style="flex:1; min-width:200px; margin-top:20px;">
            <div style="font-size:1.55rem; font-weight:900; color:white; font-family:'Outfit',sans-serif; letter-spacing:-0.5px; display:flex; align-items:center; gap:10px; text-shadow:0 2px 10px rgba(0,0,0,0.5);">
              ${currentUser} ${roleBadge}
            </div>
            <div style="color:rgba(255,255,255,.6); font-size:.85rem; margin-top:6px; display:flex; align-items:center; gap:8px;">
              <span style="color:#00f2fe; font-size:1.15rem;">💼</span> Verified Registered System Partner
            </div>
          </div>
          <div style="margin-top:20px;">
            ${adminBadgeOrSellerId}
          </div>
        </div>
      </div>

      ${statCardsHtml}

      <!-- Seller Info Card (Full Width) -->
      <div class="dashboard-card profile-details-card" style="grid-column:1/-1; background:linear-gradient(135deg, rgba(168, 85, 247, 0.04), rgba(79, 172, 254, 0.04)); border:1px solid rgba(168, 85, 247, 0.15); border-radius:20px; padding:24px; position:relative; box-shadow:0 12px 35px rgba(0,0,0,0.3); animation-delay: 0.25s;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:12px; margin-bottom:16px;">
          <h3 style="margin:0; font-size:1.2rem; color:#a855f7; display:flex; align-items:center; gap:10px; font-family:'Outfit',sans-serif; font-weight:800;">
            👤 Account Information Details
          </h3>
          <span style="font-size: 0.72rem; color: rgba(255,255,255,0.45); background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08); padding:3px 10px; border-radius:20px;">🔐 Encrypted Access</span>
        </div>

        <!-- View Mode -->
        <div id="profile-info-view-mode" style="display: block;">
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <div>
              <label style="font-size:0.75rem; color:rgba(255,255,255,0.45); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">👤 Full Name</label>
              <div id="info-lbl-fullname" class="profile-pill-capsule" style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-left:3px solid #a855f7; padding:12px 16px; border-radius:12px; font-weight:700; color:white; font-size:0.92rem; display:flex; align-items:center; gap:10px; transition: all 0.2s;" onmouseover="this.style.borderColor='rgba(168,85,247,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                👤 ${profileInfo.fullName}
              </div>
            </div>
            <div>
              <label style="font-size:0.75rem; color:rgba(255,255,255,0.45); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">📧 Gmail Address</label>
              <div id="info-lbl-gmail" class="profile-pill-capsule" style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-left:3px solid #4facfe; padding:12px 16px; border-radius:12px; font-weight:700; color:white; font-size:0.92rem; display:flex; align-items:center; gap:10px; word-break:break-all; transition: all 0.2s;" onmouseover="this.style.borderColor='rgba(79,172,254,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                📧 ${profileInfo.gmail}
              </div>
            </div>
            <div>
              <label style="font-size:0.75rem; color:rgba(255,255,255,0.45); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">📞 Phone Number</label>
              <div id="info-lbl-phone" class="profile-pill-capsule" style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-left:3px solid #ec4899; padding:12px 16px; border-radius:12px; font-weight:700; color:white; font-size:0.92rem; display:flex; align-items:center; gap:10px; transition: all 0.2s;" onmouseover="this.style.borderColor='rgba(236,72,153,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                📞 ${profileInfo.phone}
              </div>
            </div>
            <div>
              <label style="font-size:0.75rem; color:rgba(255,255,255,0.45); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">📍 Location</label>
              <div id="info-lbl-location" class="profile-pill-capsule" style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-left:3px solid #ff9f43; padding:12px 16px; border-radius:12px; font-weight:700; color:white; font-size:0.92rem; display:flex; align-items:center; gap:10px; transition: all 0.2s;" onmouseover="this.style.borderColor='rgba(255,159,67,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                📍 ${profileInfo.location}
              </div>
            </div>
            <div style="grid-column: 1 / -1;">
              <label style="font-size:0.75rem; color:rgba(255,255,255,0.45); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">💸 GCash Account Details</label>
              <div id="info-lbl-gcash" class="profile-pill-capsule" style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-left:3px solid #00f2fe; padding:12px 16px; border-radius:12px; font-weight:700; color:white; font-size:0.92rem; display:flex; align-items:center; gap:10px; transition: all 0.2s;" onmouseover="this.style.borderColor='rgba(0,242,254,0.4)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.06)'">
                💸 ${profileInfo.gcash || "N/A"}
              </div>
            </div>
            
            <div style="grid-column: 1 / -1; margin: 10px 0; border-top: 1px dashed rgba(255,255,255,0.08);"></div>

            <!-- Session Tracking Logs -->
            <div>
              <label style="font-size:0.75rem; color:rgba(46,204,113,0.6); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">📅 Last Login Date</label>
              <div id="info-lbl-login-date" class="profile-pill-capsule" style="background:rgba(46,204,113,0.04); border:1px solid rgba(46,204,113,0.12); border-left:3px solid #2ecc71; padding:12px 16px; border-radius:12px; font-weight:700; color:#2ecc71; font-size:0.92rem; display:flex; align-items:center; gap:10px;">
                📅 ${loginDate}
              </div>
            </div>
            <div>
              <label style="font-size:0.75rem; color:rgba(46,204,113,0.6); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">⏰ Last Login Time</label>
              <div id="info-lbl-login-time" class="profile-pill-capsule" style="background:rgba(46,204,113,0.04); border:1px solid rgba(46,204,113,0.12); border-left:3px solid #2ecc71; padding:12px 16px; border-radius:12px; font-weight:700; color:#2ecc71; font-size:0.92rem; display:flex; align-items:center; gap:10px;">
                ⏰ ${loginTime}
              </div>
            </div>
            <div>
              <label style="font-size:0.75rem; color:rgba(231,76,60,0.6); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">📅 Last Logout Date</label>
              <div id="info-lbl-logout-date" class="profile-pill-capsule" style="background:rgba(231,76,60,0.04); border:1px solid rgba(231,76,60,0.12); border-left:3px solid #e74c3c; padding:12px 16px; border-radius:12px; font-weight:700; color:#e74c3c; font-size:0.92rem; display:flex; align-items:center; gap:10px;">
                📅 ${logoutDate}
              </div>
            </div>
            <div>
              <label style="font-size:0.75rem; color:rgba(231,76,60,0.6); text-transform:uppercase; letter-spacing:0.05em; font-weight:700; display:block; margin-bottom:4px;">⏰ Last Logout Time</label>
              <div id="info-lbl-logout-time" class="profile-pill-capsule" style="background:rgba(231,76,60,0.04); border:1px solid rgba(231,76,60,0.12); border-left:3px solid #e74c3c; padding:12px 16px; border-radius:12px; font-weight:700; color:#e74c3c; font-size:0.92rem; display:flex; align-items:center; gap:10px;">
                ⏰ ${logoutTime}
              </div>
            </div>
          </div>
          <button class="action-btn btn-edit" onclick="window.toggleProfileInfoEdit(true)" style="margin-top:24px; width:100%; padding:14px; border-radius:12px; background:linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%); border:1px solid rgba(255,255,255,0.12); color:white; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; font-family:'Outfit',sans-serif; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 4px 15px rgba(0,0,0,0.15);" onmouseover="this.style.background='linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.08) 100%)'; this.style.transform='scale(1.01)';" onmouseout="this.style.background='linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)'; this.style.transform='scale(1)';">
            ✏️ Edit Profile Info
          </button>
        </div>

        <!-- Edit Mode -->
        <div id="profile-info-edit-mode" style="display: none;">
          <div style="display:flex; flex-direction:column; gap:16px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
              <div>
                <label style="font-size:0.75rem; color:rgba(255,255,255,0.5); font-weight:700; margin-bottom:6px; display:block;">👤 Full Name</label>
                <input type="text" id="info-ipt-fullname" class="search-input" style="width:100%; padding:12px; border-radius:10px; background:rgba(255,255,255,0.05); color:white; border:1px solid rgba(255,255,255,0.12); box-sizing:border-box; font-family:'Inter',sans-serif; font-size:0.9rem;" value="${profileInfo.fullName}">
              </div>
              <div>
                <label style="font-size:0.75rem; color:rgba(255,255,255,0.5); font-weight:700; margin-bottom:6px; display:block;">📧 Gmail Address</label>
                <input type="email" id="info-ipt-gmail" class="search-input" style="width:100%; padding:12px; border-radius:10px; background:rgba(255,255,255,0.05); color:white; border:1px solid rgba(255,255,255,0.12); box-sizing:border-box; font-family:'Inter',sans-serif; font-size:0.9rem;" value="${profileInfo.gmail}">
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
              <div>
                <label style="font-size:0.75rem; color:rgba(255,255,255,0.5); font-weight:700; margin-bottom:6px; display:block;">📞 Phone Number</label>
                <input type="text" id="info-ipt-phone" class="search-input" style="width:100%; padding:12px; border-radius:10px; background:rgba(255,255,255,0.05); color:white; border:1px solid rgba(255,255,255,0.12); box-sizing:border-box; font-family:'Inter',sans-serif; font-size:0.9rem;" value="${profileInfo.phone}">
              </div>
              <div>
                <label style="font-size:0.75rem; color:rgba(255,255,255,0.5); font-weight:700; margin-bottom:6px; display:block;">📍 Location</label>
                <input type="text" id="info-ipt-location" class="search-input" style="width:100%; padding:12px; border-radius:10px; background:rgba(255,255,255,0.05); color:white; border:1px solid rgba(255,255,255,0.12); box-sizing:border-box; font-family:'Inter',sans-serif; font-size:0.9rem;" value="${profileInfo.location}">
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr; gap:16px;">
              <div>
                <label style="font-size:0.75rem; color:rgba(255,255,255,0.5); font-weight:700; margin-bottom:6px; display:block;">💸 GCash Number</label>
                <input type="tel" id="info-ipt-gcash" class="search-input" style="width:100%; padding:12px; border-radius:10px; background:rgba(255,255,255,0.05); color:white; border:1px solid rgba(255,255,255,0.12); box-sizing:border-box; font-family:'Inter',sans-serif; font-size:0.9rem;" value="${profileInfo.gcash || ''}" placeholder="09xxxxxxxxx">
              </div>
            </div>
          </div>
          <div style="display:flex; gap:10px; margin-top:24px;">
            <button class="action-btn btn-delete" onclick="window.toggleProfileInfoEdit(false)" style="flex:1; padding:12px; border-radius:12px; font-weight:700; cursor:pointer; font-family:'Outfit',sans-serif;">
              ❌ Cancel
            </button>
            <button class="action-btn" onclick="window.saveProfileInfo()" style="flex:2; padding:12px; border-radius:12px; background:linear-gradient(135deg, #00f2fe, #4facfe); border:none; color:white; font-weight:700; cursor:pointer; font-family:'Outfit',sans-serif; box-shadow: 0 4px 15px rgba(0, 242, 254, 0.3);">
              💾 Save Changes
            </button>
          </div>
        </div>
      </div>

      </div>

      <!-- How to search tip -->
      <div style="grid-column: 1 / -1; width: 100%; margin-top: 24px; background:linear-gradient(135deg, rgba(0, 242, 254, 0.05), rgba(168, 85, 247, 0.05)); border:1px solid rgba(0, 242, 254, 0.15); border-radius:16px; padding:16px 20px; box-shadow:0 8px 30px rgba(0,0,0,0.2); box-sizing: border-box;">
        <div style="color:#00f2fe;font-weight:700;font-size:.88rem;margin-bottom:6px;display:flex;align-items:center;gap:6px;font-family:'Outfit',sans-serif;">🔍 Quick Seller Search Guide</div>
        <div style="color:rgba(255,255,255,.55);font-size:.82rem;line-height:1.7;">
          In the <strong style="color:white;">Global Market</strong>, use the Seller search input to filter your listings.<br>
          Type your name: <code style="background:rgba(255,255,255,0.08);color:#00f2fe;padding:2px 8px;border-radius:6px;font-family:monospace;font-size:0.78rem;border:1px solid rgba(255,255,255,0.05);">${currentUser}</code>&nbsp;&nbsp;
          or your public ID: <code style="background:rgba(255,255,255,0.08);color:#ff9f43;padding:2px 8px;border-radius:6px;font-family:monospace;font-size:0.78rem;border:1px solid rgba(255,255,255,0.05);">${sellerId}</code>
        </div>
      </div>

      ${salesHistoryHtml}

      <!-- Login & Logout Connection Session History Feed -->
      <div class="profile-history-card" style="grid-column: 1 / -1; width: 100%; margin-top: 20px; margin-bottom: 20px; background: rgba(255, 255, 255, 0.01); border: 1px solid rgba(255, 255, 255, 0.05); padding: 14px 20px; border-radius: 16px; animation-delay: 0.4s; box-sizing: border-box;">
        <h2 style="font-size:1.1rem;margin-bottom:12px;font-family:'Outfit',sans-serif;font-weight:800;color:white;display:flex;align-items:center;justify-content:space-between;width:100%;">
          <span style="display:flex;align-items:center;gap:8px;">🕒 Login & Logout Session History</span>
          <button onclick="window.clearSessionHistory()" style="background:rgba(231,76,60,0.15); border:1px solid rgba(231,76,60,0.3); color:#ff7675; padding:5px 10px; border-radius:6px; font-size:0.7rem; font-weight:bold; cursor:pointer; display:flex; align-items:center; gap:6px; transition: all 0.2s;" onmouseover="this.style.background='rgba(231,76,60,0.3)'" onmouseout="this.style.background='rgba(231,76,60,0.15)'">
            🗑️ Clear History
          </button>
        </h2>
        <div style="max-height: 150px; overflow-y: auto; padding-right: 4px; display: flex; flex-direction: column; gap: 8px;">
          ${sessionRows}
        </div>
      </div>
    `;
  }

  // ── Profile Slogan & Biography Save Logic ─────────────────────
  window.toggleProfileInfoEdit = function (showEdit) {
    const viewDiv = document.getElementById("profile-info-view-mode");
    const editDiv = document.getElementById("profile-info-edit-mode");
    if (viewDiv && editDiv) {
      viewDiv.style.display = showEdit ? "none" : "block";
      editDiv.style.display = showEdit ? "block" : "none";
    }
  };

  window.saveProfileInfo = function () {
    const currentUser = localStorage.getItem("currentUser") || "Unknown";
    const fullName = document.getElementById("info-ipt-fullname")?.value.trim() || currentUser;
    const gmail = document.getElementById("info-ipt-gmail")?.value.trim() || (currentUser.toLowerCase().replace(/\s+/g, "") + "@gmail.com");
    const phone = document.getElementById("info-ipt-phone")?.value.trim() || "+63 900 000 0000";
    const location = document.getElementById("info-ipt-location")?.value.trim() || "Manila, Philippines";
    const gcash = document.getElementById("info-ipt-gcash")?.value.trim() || "N/A";

    const newInfo = { fullName, gmail, phone, location, gcash };
    localStorage.setItem("profile_info_" + currentUser, JSON.stringify(newInfo));

    // Refresh labels instantly without complete reload!
    const lblFullName = document.getElementById("info-lbl-fullname");
    const lblGmail = document.getElementById("info-lbl-gmail");
    const lblPhone = document.getElementById("info-lbl-phone");
    const lblLocation = document.getElementById("info-lbl-location");
    const lblGcash = document.getElementById("info-lbl-gcash");

    if (lblFullName) lblFullName.textContent = "👤 " + fullName;
    if (lblGmail) lblGmail.textContent = "📧 " + gmail;
    if (lblPhone) lblPhone.textContent = "📞 " + phone;
    if (lblLocation) lblLocation.textContent = "📍 " + location;
    if (lblGcash) lblGcash.textContent = "💸 " + gcash;

    // Sync back to users database
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    for (const key in users) {
      if (users[key].name === currentUser) {
        users[key].gcash = gcash;
        localStorage.setItem("users", JSON.stringify(users));
        break;
      }
    }

    // Log activity
    logActivity("Updated Profile Bio Info", {
      name: currentUser,
      supplier: fullName,
      amountQty: "Contact details & GCash updated",
    });

    window.toggleProfileInfoEdit(false);
    alert("Profile information saved successfully!");
  };

  window.clearSessionHistory = function () {
    const currentUser = localStorage.getItem("currentUser") || "Unknown";
    if (confirm("Are you sure you want to clear all your login and logout session history logs?")) {
      localStorage.removeItem(`session_history_${currentUser}`);
      renderProfile();
    }
  };

  window.deleteSessionLog = function (index) {
    const currentUser = localStorage.getItem("currentUser") || "Unknown";
    let sessionLogs = JSON.parse(localStorage.getItem(`session_history_${currentUser}`)) || [];
    if (confirm("Are you sure you want to delete this session log entry?")) {
      sessionLogs.splice(index, 1);
      localStorage.setItem(`session_history_${currentUser}`, JSON.stringify(sessionLogs));
      renderProfile();
    }
  };

  // View Details Redesigned with Category Animations
  window.openMarketDetail = function (id) {
    const p = inventory.find((p) => p.id == id);
    if (!p) return;
    enrichProduct(p, buildSalesMap());

    const modalContent = document.querySelector("#market-detail-modal .modal-content");
    if (modalContent) {
      modalContent.className = "modal-content detail-modal-split " + getCategoryClass(p.category);
    }

    // Set standard detail fields
    if (document.getElementById("detail-title")) {
      document.getElementById("detail-title").textContent = p.name;
    }
    if (document.getElementById("detail-name")) {
      document.getElementById("detail-name").textContent = p.name;
    }
    if (document.getElementById("detail-item-name")) {
      document.getElementById("detail-item-name").textContent = p.name;
    }
    if (document.getElementById("detail-category")) {
      document.getElementById("detail-category").textContent = p.category;
    }
    if (document.getElementById("detail-category-badge")) {
      document.getElementById("detail-category-badge").textContent = p.category;
    }
    if (document.getElementById("detail-seller")) {
      document.getElementById("detail-seller").textContent = p.owner || "System";
    }
    if (document.getElementById("detail-pane-seller")) {
      document.getElementById("detail-pane-seller").textContent = p.owner || "System";
    }

    const condHtml = `<span class="cond-badge ${COND_CLASS[p.condition] || "cond-good"}">${COND_EMOJI[p.condition] || ""} ${p.condition}</span>`;
    if (document.getElementById("detail-condition")) {
      document.getElementById("detail-condition").innerHTML = condHtml;
    }

    // Set left pane condition badge
    const paneBadge = document.getElementById("detail-pane-badge");
    if (paneBadge) {
      paneBadge.className = "pane-badge font-bold cond-badge " + (COND_CLASS[p.condition] || "cond-good");
      paneBadge.innerHTML = (COND_EMOJI[p.condition] || "") + " " + p.condition;
    }

    const priceText = "$" + parseFloat(p.price).toFixed(2);
    if (document.getElementById("detail-price")) {
      document.getElementById("detail-price").textContent = priceText;
    }
    if (document.getElementById("detail-pane-price")) {
      document.getElementById("detail-pane-price").textContent = priceText;
    }

    const stockHtml = statusBadge(p.quantity);
    if (document.getElementById("detail-stock")) {
      document.getElementById("detail-stock").innerHTML = stockHtml;
    }
    if (document.getElementById("detail-pane-stock")) {
      document.getElementById("detail-pane-stock").innerHTML = stockHtml;
    }

    const supplierText = p.supplier || "N/A";
    if (document.getElementById("detail-supplier")) {
      document.getElementById("detail-supplier").textContent = supplierText;
    }
    if (document.getElementById("detail-pane-supplier")) {
      document.getElementById("detail-pane-supplier").textContent = supplierText;
    }

    const descText = p.description || "No description available.";
    if (document.getElementById("detail-description")) {
      document.getElementById("detail-description").textContent = descText;
    }
    if (document.getElementById("detail-overview-text")) {
      document.getElementById("detail-overview-text").textContent = descText;
    }

    const listedText = new Date(p.listedDate).toLocaleDateString();
    if (document.getElementById("detail-listed")) {
      document.getElementById("detail-listed").textContent = listedText;
    }
    if (document.getElementById("detail-listed-date")) {
      document.getElementById("detail-listed-date").textContent = "Listed " + listedText;
    }

    const ratingHtml = starsHtml(p.rating, p.totalSold || 0);
    if (document.getElementById("detail-rating")) {
      document.getElementById("detail-rating").innerHTML = ratingHtml;
    }

    // Set Animated Icon based on category
    const animIconContainer = document.getElementById("detail-animated-icon");
    if (animIconContainer) {
      animIconContainer.innerHTML = getAnimatedIconHtml(p.category);
    }

    // Admin Fields
    const isAdmin = localStorage.getItem("isAdminSession") === "true";
    const costCard = document.getElementById("admin-detail-cost-card");
    const profitCard = document.getElementById("admin-detail-profit-card");
    if (costCard && profitCard) {
      if (isAdmin) {
        costCard.style.display = "block";
        profitCard.style.display = "block";
        const costVal = parseFloat(p.costPrice || 0);
        const priceVal = parseFloat(p.price || 0);
        const netProfit = priceVal - costVal;
        const profitMargin = priceVal > 0 ? Math.round((netProfit / priceVal) * 100) : 0;

        const costTextEl = document.getElementById("detail-pane-cost");
        const profitTextEl = document.getElementById("detail-pane-profit");
        if (costTextEl) costTextEl.textContent = "$" + costVal.toFixed(2);
        if (profitTextEl) profitTextEl.textContent = "$" + netProfit.toFixed(2) + " (" + profitMargin + "%)";
      } else {
        costCard.style.display = "none";
        profitCard.style.display = "none";
      }
    }

    const buyBtn = document.getElementById("detail-buy-btn");
    if (buyBtn) {
      if (isAdmin) {
        buyBtn.style.display = "none";
      } else {
        buyBtn.style.display = "flex";
        if (p.quantity <= 0) {
          buyBtn.innerHTML = "❌ Out of Stock";
          buyBtn.style.background = "rgba(231, 76, 60, 0.15)";
          buyBtn.style.color = "#ff7675";
          buyBtn.style.border = "1px solid rgba(231, 76, 60, 0.3)";
          buyBtn.style.cursor = "not-allowed";
          buyBtn.onclick = null;
        } else {
          buyBtn.innerHTML = "⚡ Buy Now";
          buyBtn.style.background = "";
          buyBtn.style.color = "";
          buyBtn.style.border = "";
          buyBtn.style.cursor = "pointer";
          buyBtn.onclick = () => {
            document.getElementById("market-detail-modal").classList.add("hidden");
            openBuyModal(id);
          };
        }
      }
    }

    document.getElementById("market-detail-modal").classList.remove("hidden");
  };

  // ── Sales History Modal ─────────────────────────────────────────
  window.openSalesHistoryModal = function () {
    const allLogs = JSON.parse(localStorage.getItem("activityLogs") || "[]");
    // Use "Bought from Market" entries — they have Seller info
    const saleLogs = allLogs
      .filter((l) => l.action.includes("Bought from Market"))
      .reverse();

    const tbody = document.getElementById("sales-history-tbody");
    const summaryEl = document.getElementById("sales-summary");
    if (!tbody || !summaryEl) return;

    let totalRevenue = 0;
    let totalQty = 0;

    tbody.innerHTML = "";

    if (saleLogs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:40px;opacity:.4;font-size:.9rem;">No sales recorded yet.</td></tr>`;
    } else {
      saleLogs.forEach((log) => {
        const qtyMatch = log.amountQty.match(/Qty:\s*(\d+)/i);
        const totalMatch = log.amountQty.match(/Total:\s*\$([0-9.]+)/i);
        const sellerMatch = log.amountQty.match(/Seller:\s*([^|]+)/i);

        const qty = qtyMatch ? parseInt(qtyMatch[1]) : 1;
        const total = totalMatch ? parseFloat(totalMatch[1]) : 0;
        const seller = sellerMatch ? sellerMatch[1].trim() : "System";
        const buyer = log.user || "Unknown";
        const date = new Date(log.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        totalRevenue += total;
        totalQty += qty;

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td style="font-size:.78rem;opacity:.65;">${date}</td>
          <td><strong style="font-size:.88rem;">${log.itemName || "N/A"}</strong></td>
          <td style="color:#ff9f43;font-weight:600;">${seller}</td>
          <td style="color:#4facfe;">${buyer}</td>
          <td style="text-align:center;font-weight:600;">${qty}</td>
          <td style="color:#96c93d;font-weight:700;">$${total.toFixed(2)}</td>
        `;
        tbody.appendChild(tr);
      });
    }

    summaryEl.innerHTML = `
      <div style="background:rgba(150,201,61,.12);border:1px solid rgba(150,201,61,.3);border-radius:10px;padding:10px 18px;text-align:center;min-width:120px;">
        <div style="color:#96c93d;font-size:1.15rem;font-weight:800;">$${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
        <div style="color:rgba(255,255,255,.45);font-size:.73rem;margin-top:2px;">Total Revenue</div>
      </div>
      <div style="background:rgba(79,172,254,.12);border:1px solid rgba(79,172,254,.3);border-radius:10px;padding:10px 18px;text-align:center;min-width:120px;">
        <div style="color:#4facfe;font-size:1.15rem;font-weight:800;">${saleLogs.length}</div>
        <div style="color:rgba(255,255,255,.45);font-size:.73rem;margin-top:2px;">Transactions</div>
      </div>
      <div style="background:rgba(255,159,67,.12);border:1px solid rgba(255,159,67,.3);border-radius:10px;padding:10px 18px;text-align:center;min-width:120px;">
        <div style="color:#ff9f43;font-size:1.15rem;font-weight:800;">${totalQty}</div>
        <div style="color:rgba(255,255,255,.45);font-size:.73rem;margin-top:2px;">Units Sold</div>
      </div>
    `;

    document.getElementById("sales-history-modal").classList.remove("hidden");
  };

  // Close sales history on backdrop
  document
    .getElementById("sales-history-modal")
    ?.addEventListener("click", function (e) {
      if (e.target === this) this.classList.add("hidden");
    });

  // Favorites
  window.toggleFav = function (id, btn) {
    if (favorites.includes(id)) {
      favorites = favorites.filter((f) => f !== id);
      btn.textContent = "🤍";
      btn.classList.remove("favorited");
    } else {
      favorites.push(id);
      btn.textContent = "❤️";
      btn.classList.add("favorited");
    }
    saveFavs();
  };

  // Cart
  window.addToCart = function (id) {
    if (localStorage.getItem("isAdminSession") === "true") {
      alert("Administrators cannot purchase items or add them to the cart!");
      return;
    }
    const p = inventory.find((p) => p.id == id);
    if (!p) return;

    let qtyToBuy = 1;
    const maxQty = p.quantity;

    if (maxQty > 1) {
      const userInput = prompt(`Ilang piraso ng "${p.name}" ang nais mong bilhin?\nAvailable na stock: ${maxQty} piraso\n\n(Tip: Maaari mong i-type ang "max" para bilhin ang lahat ng stock)`, "1");
      if (userInput === null) return; // User cancelled

      let parsed;
      if (userInput.trim().toLowerCase() === "max") {
        parsed = maxQty;
      } else {
        parsed = parseInt(userInput, 10);
      }

      if (isNaN(parsed) || parsed <= 0) {
        alert("Pakiusap magpasok ng tamang numero ng piraso (dapat mas mataas sa 0).");
        return;
      }
      if (parsed > maxQty) {
        alert(`Paumanhin! ${maxQty} piraso lamang ang natitirang stock para sa produktong ito.`);
        return;
      }
      qtyToBuy = parsed;
    } else if (maxQty <= 0) {
      alert("Paumanhin, out of stock na po ang produktong ito!");
      return;
    }

    const existing = cart.find((c) => c.id == id);
    if (existing) {
      existing.qty = Math.min(existing.qty + qtyToBuy, p.quantity);
    } else {
      cart.push({
        id: p.id,
        name: p.name,
        price: p.price,
        seller: p.owner || "System",
        category: p.category,
        qty: qtyToBuy,
        maxQty: p.quantity,
      });
    }
    saveCart();
    // Mini flash feedback
    const btn = document.querySelector(
      `.btn-cart[onclick="addToCart(${id})"]`,
    );
    if (btn) {
      btn.textContent = `✅ Added (${qtyToBuy} pcs)`;
      setTimeout(() => {
        btn.textContent = "＋ CART";
      }, 1200);
    }
  };

  window.openCartModal = function () {
    renderCartModal();
    document.getElementById("cart-modal").classList.remove("hidden");
  };

  function renderCartModal() {
    const wrap = document.getElementById("cart-items-wrap");
    const totalEl = document.getElementById("cart-total");
    const emptyMsg = document.getElementById("cart-empty-msg");
    if (!wrap) return;

    if (cart.length === 0) {
      wrap.innerHTML = "";
      if (emptyMsg) {
        emptyMsg.style.display = "block";
        wrap.appendChild(emptyMsg);
      }
      if (totalEl) totalEl.textContent = "$0.00";
      return;
    }
    if (emptyMsg) emptyMsg.style.display = "none";

    wrap.innerHTML = cart
      .map(
        (c, i) => `
      <div class="cart-item-row">
        <div class="cart-item-info">
          <div class="cart-item-name">${c.name}</div>
          <div class="cart-item-sub">${c.category} • Seller: ${c.seller}</div>
        </div>
        <div class="cart-qty-ctrl">
          <button class="cart-qty-btn" onclick="cartQtyChange(${i}, -1)">−</button>
          <span style="min-width:24px;text-align:center;font-weight:700;">${c.qty}</span>
          <button class="cart-qty-btn" onclick="cartQtyChange(${i}, 1)">+</button>
          <button class="cart-qty-btn" onclick="cartQtyMax(${i})" style="margin-left: 5px; padding: 2px 6px; font-size: 0.7rem; background: rgba(0, 242, 254, 0.15); border: 1px solid rgba(0, 242, 254, 0.3); color: #00f2fe; border-radius: 4px; font-weight: bold; cursor: pointer; height: 24px; display: flex; align-items: center; justify-content: center; transition: all 0.2s ease;" onmouseover="this.style.background='rgba(0, 242, 254, 0.3)'; this.style.borderColor='#00f2fe';" onmouseout="this.style.background='rgba(0, 242, 254, 0.15)'; this.style.borderColor='rgba(0, 242, 254, 0.3)';">MAX</button>
        </div>
        <div class="cart-item-price">$${(c.price * c.qty).toFixed(2)}</div>
        <button onclick="removeFromCart(${i})" style="background:rgba(231,76,60,.2);border:1px solid rgba(231,76,60,.3);border-radius:7px;color:#e74c3c;padding:4px 9px;cursor:pointer;font-size:.85rem;">🗑</button>
      </div>`,
      )
      .join("");

    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    if (totalEl) totalEl.textContent = "$" + total.toFixed(2);
  }

  window.cartQtyChange = function (i, delta) {
    cart[i].qty = Math.max(1, Math.min(cart[i].qty + delta, cart[i].maxQty));
    saveCart();
    renderCartModal();
  };

  window.cartQtyMax = function (i) {
    cart[i].qty = cart[i].maxQty;
    saveCart();
    renderCartModal();
  };

  window.removeFromCart = function (i) {
    cart.splice(i, 1);
    saveCart();
    renderCartModal();
  };

  window.checkoutCart = function () {
    if (cart.length === 0) return alert("Your cart is empty!");
    if (
      !confirm(
        `Checkout ${cart.reduce((s, c) => s + c.qty, 0)} item(s) for $${cart.reduce((s, c) => s + c.price * c.qty, 0).toFixed(2)}?`,
      )
    )
      return;

    const currentUser = localStorage.getItem("currentUser") || "Unknown";
    let success = true;

    cart.forEach((cartItem) => {
      const idx = inventory.findIndex((p) => p.id == cartItem.id);
      if (idx === -1 || inventory[idx].quantity < cartItem.qty) {
        success = false;
        return;
      }
      const total = (cartItem.qty * cartItem.price).toFixed(2);
      const receiptNo = "RCP-" + Date.now().toString().slice(-8);
      inventory[idx].quantity -= cartItem.qty;

      const myIdx = inventory.findIndex(
        (p) =>
          p.owner === currentUser &&
          p.category === cartItem.category &&
          p.price === cartItem.price,
      );
      if (myIdx !== -1) inventory[myIdx].quantity += cartItem.qty;
      else
        inventory.push({
          id: Date.now() + Math.random(),
          name: cartItem.name,
          category: cartItem.category,
          price: cartItem.price,
          quantity: cartItem.qty,
          supplier: inventory[idx]?.supplier || "N/A",
          owner: currentUser,
        });

      logActivity("🛒 Bought from Market", {
        name: cartItem.name,
        supplier: inventory[idx]?.supplier || "N/A",
        amountQty: `Qty: ${cartItem.qty} | Total: $${total} | Seller: ${cartItem.seller} | Ref: ${receiptNo}`,
      });
      logActivity("💰 Item Sold (Market)", {
        name: cartItem.name,
        supplier: inventory[idx]?.supplier || "N/A",
        amountQty: `Qty Sold: ${cartItem.qty} | Total: $${total} | Buyer: ${currentUser} | Ref: ${receiptNo}`,
      }, cartItem.seller);

      // Delete user's product if it is fully sold out (do not delete official stock)
      const isOfficial = inventory[idx] && (inventory[idx].owner === "System" || (inventory[idx].owner && inventory[idx].owner.includes("Admin")) || inventory[idx].isSeed || inventory[idx].isCatalog);
      if (inventory[idx] && inventory[idx].quantity <= 0 && !isOfficial) {
        inventory.splice(idx, 1);
      }

      // Record this purchase in system/admin store purchases if it's an official item
      if (isOfficial) {
        const allPurchases = JSON.parse(localStorage.getItem("purchases") || "[]");
        allPurchases.push({
          id: Date.now() + Math.random(),
          name: cartItem.name,
          price: parseFloat(cartItem.price),
          qty: cartItem.qty,
          buyer: currentUser,
          seller: cartItem.seller || "System",
          date: new Date().toISOString(),
          ref: receiptNo
        });
        localStorage.setItem("purchases", JSON.stringify(allPurchases));
      }
    });

    if (!success) {
      alert("Some items could not be checked out (insufficient stock).");
      return;
    }
    cart = [];
    saveCart();
    saveInventory();
    renderMarket();
    document.getElementById("cart-modal").classList.add("hidden");
    alert("✅ Checkout successful! Check your inventory.");
  };

  // Global Functions for inline onclick
  window.openStockModal = function (id) {
    const product = inventory.find((p) => p.id == id);
    if (!product) return;
    document.getElementById("stock-prod-id").value = id;
    document.getElementById("stock-prod-name").textContent = product.name;
    document.getElementById("stock-amount").value = "";
    stockModal.classList.remove("hidden");
  };

  window.openBuyModal = function (id) {
    if (localStorage.getItem("isAdminSession") === "true") {
      alert("Administrators cannot purchase items!");
      return;
    }
    const product = inventory.find((p) => p.id == id);
    if (!product) return;
    document.getElementById("buy-prod-id").value = id;
    document.getElementById("buy-prod-name").textContent = product.name;
    document.getElementById("buy-prod-seller").textContent =
      product.owner || "System";
    document.getElementById("buy-amount").max = product.quantity;
    document.getElementById("buy-amount").value = 1;

    const maxBtn = document.getElementById("buy-max-btn");
    if (maxBtn) {
      maxBtn.textContent = `MAX (${product.quantity})`;
    }

    buyModal.classList.remove("hidden");
  };

  window.editProduct = function (id) {
    const product = inventory.find((p) => p.id == id);
    if (!product) return;

    const form = document.getElementById("user-product-form");
    if (form) form.reset();

    document.getElementById("user-prod-id").value = product.id;

    const isAdmin = localStorage.getItem("isAdminSession") === "true";
    const titleEl = document.getElementById("user-product-modal-title");
    if (titleEl) {
      titleEl.textContent = isAdmin ? "✏️ Edit Item Stock" : "✏️ Edit Product";
    }
    const submitBtn = document.getElementById("user-product-submit-btn");
    if (submitBtn) {
      submitBtn.textContent = isAdmin ? "💾 Update Item Stock" : "💾 Update Product";
    }
    const priceInput = document.getElementById("user-prod-price");
    if (priceInput) {
      if (isAdmin) {
        priceInput.removeAttribute("readonly");
        priceInput.style.opacity = "1";
        priceInput.style.cursor = "text";
      } else {
        priceInput.setAttribute("readonly", "true");
        priceInput.style.opacity = "0.7";
        priceInput.style.cursor = "not-allowed";
      }
    }

    populateUserProductSelect(); // Populate it first!

    // Find matching catalog item index in DEFAULT_PRODUCTS or database
    let selectValue = "";
    const catalogIndex = DEFAULT_PRODUCTS.findIndex((dp) => dp.name === product.name);
    if (catalogIndex !== -1) {
      selectValue = 1000 + catalogIndex;
    } else {
      const dbCatalogItem = inventory.find((p) => p.isCatalog && p.name === product.name);
      if (dbCatalogItem) {
        selectValue = dbCatalogItem.id;
      }
    }

    const selectEl = document.getElementById("user-prod-select");
    if (selectEl && selectValue) {
      selectEl.value = selectValue;
      // Trigger the select's change event so the preview card updates!
      selectEl.dispatchEvent(new Event("change"));
    }

    // Pre-fill Item Condition
    const condRadio = document.querySelector(`input[name="user-prod-condition"][value="${product.condition || "New"}"]`);
    if (condRadio) {
      condRadio.checked = true;
      const condCards = document.querySelectorAll(".user-cond-card");
      condCards.forEach((c) => {
        if (c.getAttribute("data-cond") === (product.condition || "New")) {
          c.style.borderColor = COND_COLOR[product.condition || "New"] || "#96c93d";
          c.style.background = "rgba(255,255,255,0.02)";
        } else {
          c.style.borderColor = "rgba(255,255,255,0.12)";
          c.style.background = "#0d1117";
        }
      });
    }

    // Pre-fill price and quantity
    const priceEl = document.getElementById("user-prod-price");
    if (priceEl) priceEl.value = product.price;
    const qtyEl = document.getElementById("user-prod-qty");
    if (qtyEl) qtyEl.value = product.quantity;

    // Pre-fill purpose
    const purposeRadio = document.querySelector(`input[name="user-prod-purpose"][value="${product.purpose || "For Sale"}"]`);
    if (purposeRadio) purposeRadio.checked = true;

    // Hide "Purpose" section for Admin — admin stock is always "For Sale"
    const purposeSection = document.getElementById("user-prod-purpose-section");
    if (purposeSection) {
      purposeSection.style.display = isAdmin ? "none" : "";
    }
    // Force For Sale radio for admin so saving always sets correct purpose
    if (isAdmin) {
      const forSaleRadio = document.querySelector('input[name="user-prod-purpose"][value="For Sale"]');
      if (forSaleRadio) forSaleRadio.checked = true;
    }

    // Open modal
    document.getElementById("user-product-modal").classList.remove("hidden");
  };

  window.deleteProduct = function (id) {
    if (confirm("Are you sure you want to delete this product?")) {
      const product = inventory.find((p) => p.id == id);
      inventory = inventory.filter((p) => p.id != id);
      saveInventory();
      if (product) {
        logActivity("Deleted Product", {
          name: product.name,
          supplier: product.supplier,
          amountQty: `Removed`,
        });
      }
    }
  };

  window.approveProduct = function (id) {
    const product = inventory.find((p) => p.id == id);
    if (!product) return;
    product.approved = !product.approved;
    saveInventory();
    logActivity(product.approved ? "Approved Product" : "Unapproved Product", {
      name: product.name,
      supplier: product.supplier,
      amountQty: `Market Status changed`,
    });
  };

  // Modal Event Listeners
  // ── Populate user catalog selector ─────────────────────────────
  function populateUserProductSelect(searchTerm = "") {
    const sel = document.getElementById("user-prod-select");
    if (!sel) return;

    // Read fresh from localStorage
    let freshInv = JSON.parse(localStorage.getItem("inventory")) || [];

    // If admin catalog is missing or wiped, silently restore from DEFAULT_PRODUCTS
    const hasAdminItems = freshInv.some(
      (p) => p.isCatalog && p.quantity > 0,
    );
    if (!hasAdminItems) {
      const adminDefaults = DEFAULT_PRODUCTS.map((p, i) => ({
        id: 1000 + i,
        name: p.name,
        description: p.description,
        category: p.category,
        costPrice: p.costPrice,
        price: p.price,
        quantity: p.quantity,
        supplier: p.supplier,
        owner: randNames[(1000 + i) % randNames.length],
        isCatalog: true,
        purpose: "For Sale",
        approved: true,
        condition: "New",
        listedDate: new Date(
          Date.now() - Math.random() * 15 * 86400000,
        ).toISOString(),
      }));
      // Preserve any existing user items
      const userItems = freshInv.filter((p) => !p.isCatalog);
      freshInv = [...adminDefaults, ...userItems];
      inventory = freshInv;
      localStorage.setItem("inventory", JSON.stringify(inventory));
    }

    const lower = searchTerm.toLowerCase();
    const isAdmin = localStorage.getItem("isAdminSession") === "true";
    const catalogItems = freshInv.filter(
      (p) => p.isCatalog && (isAdmin || p.quantity > 0),
    );
    const filtered = lower
      ? catalogItems.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          p.category.toLowerCase().includes(lower),
      )
      : catalogItems;

    sel.innerHTML =
      '<option value="" disabled selected>— Select a product —</option>';

    const byCategory = {};
    filtered.forEach((p) => {
      if (!byCategory[p.category]) byCategory[p.category] = [];
      byCategory[p.category].push(p);
    });

    Object.entries(byCategory).forEach(([cat, items]) => {
      const grp = document.createElement("optgroup");
      grp.label = `${cat} (${items.length} items/brands)`;
      items.forEach((p) => {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = `${p.category} ${p.name} ${p.quantity}`;
        opt.style.background = "#1e2840";
        grp.appendChild(opt);
      });
      sel.appendChild(grp);
    });
  }

  if (addProductBtn) {
    addProductBtn.addEventListener("click", () => {
      const isAdmin = localStorage.getItem("isAdminSession") === "true";

      const form = document.getElementById("user-product-form");
      if (form) form.reset();
      document.getElementById("user-prod-id").value = ""; // Clear the ID!
      const titleEl = document.getElementById("user-product-modal-title");
      if (titleEl) {
        titleEl.textContent = isAdmin ? "🏪 Add to Item Stock" : "📦 Add to My Inventory";
      }
      const submitBtn = document.getElementById("user-product-submit-btn");
      if (submitBtn) {
        submitBtn.textContent = isAdmin ? "🏪 Add to Item Stock" : "✅ Add to My Inventory";
      }
      const priceInput = document.getElementById("user-prod-price");
      if (priceInput) {
        if (isAdmin) {
          priceInput.removeAttribute("readonly");
          priceInput.style.opacity = "1";
          priceInput.style.cursor = "text";
        } else {
          priceInput.setAttribute("readonly", "true");
          priceInput.style.opacity = "0.7";
          priceInput.style.cursor = "not-allowed";
        }
      }

      const preview = document.getElementById("user-prod-preview");
      const profitRow = document.getElementById("upv-profit-row");
      if (preview) preview.style.display = "none";
      if (profitRow) profitRow.style.display = "none";
      const qtyEl = document.getElementById("user-prod-qty");
      if (qtyEl) qtyEl.value = 1;
      populateUserProductSelect();

      // Hide "Purpose" section for Admin
      const purposeSection = document.getElementById("user-prod-purpose-section");
      if (purposeSection) {
        purposeSection.style.display = isAdmin ? "none" : "";
      }
      if (isAdmin) {
        const forSaleRadio = document.querySelector('input[name="user-prod-purpose"][value="For Sale"]');
        if (forSaleRadio) forSaleRadio.checked = true;
      }

      document.getElementById("user-product-modal").classList.remove("hidden");
    });
  }

  const addMarketProductBtn = document.getElementById("add-market-product-btn");
  if (addMarketProductBtn) {
    addMarketProductBtn.addEventListener("click", () => {
      if (addProductBtn) {
        addProductBtn.click();
        // Default the purpose to 'For Sale' since they want to sell on the market!
        const forSaleRadio = document.querySelector('input[name="user-prod-purpose"][value="For Sale"]');
        if (forSaleRadio) {
          forSaleRadio.checked = true;
        }
      }
    });
  }

  // ── User product modal — catalog select change ──────────────────
  // ── Condition price multipliers & colors ───────────────────────
  const COND_MULT = { New: 1.2, "Like New": 1.1, Good: 0.9, Fair: 0.75 };
  const COND_COLOR = {
    New: "#96c93d",
    "Like New": "#4facfe",
    Good: "#f39c12",
    Fair: "#e74c3c",
  };
  const COND_LABEL = {
    New: "+20% markup",
    "Like New": "+10% markup",
    Good: "\u221210% discount",
    Fair: "\u221225% discount",
  };

  // Shared helper — updates price input, profit row, and card highlights
  function refreshPriceUI(sysPrice, cond) {
    const mult = COND_MULT[cond] || 1.2;
    const color = COND_COLOR[cond] || "#96c93d";
    const sellPrice = parseFloat((sysPrice * mult).toFixed(2));
    const diff = parseFloat((sellPrice - sysPrice).toFixed(2));
    const isPositive = diff >= 0;

    // Price input
    const priceInput = document.getElementById("user-prod-price");
    if (priceInput) priceInput.value = sellPrice.toFixed(2);

    // Preview top-right price badge
    const priceEl = document.getElementById("upv-price");
    if (priceEl) {
      priceEl.textContent = "$" + sellPrice.toFixed(2);
      priceEl.style.color = color;
    }

    // Profit breakdown row
    const sysEl = document.getElementById("upv-sys-price");
    const sellEl = document.getElementById("upv-sell-price");
    const profitEl = document.getElementById("upv-profit");
    const pctEl = document.getElementById("upv-markup-pct");
    const rowEl = document.getElementById("upv-profit-row");
    if (sysEl) sysEl.textContent = "$" + sysPrice.toFixed(2);
    if (sellEl) {
      sellEl.textContent = "$" + sellPrice.toFixed(2);
      sellEl.style.color = color;
    }
    if (profitEl) {
      profitEl.textContent =
        (isPositive ? "+$" : "-$") + Math.abs(diff).toFixed(2);
      profitEl.style.color = isPositive ? "#f39c12" : "#e74c3c";
    }
    if (pctEl) {
      pctEl.textContent = isPositive
        ? "(" + Math.round((mult - 1) * 100) + "% up)"
        : "(" + Math.round((1 - mult) * 100) + "% off)";
      pctEl.style.color = color;
    }
    if (rowEl) rowEl.style.display = "block";

    // Update card borders & pct labels
    document.querySelectorAll(".user-cond-card").forEach((card) => {
      const c = card.dataset.cond;
      const lbl = card.querySelector(".cond-pct-label");
      if (c === cond) {
        card.style.borderColor = COND_COLOR[c] || "#96c93d";
        if (lbl) lbl.style.color = COND_COLOR[c] || "#96c93d";
      } else {
        card.style.borderColor = "rgba(255,255,255,0.12)";
        if (lbl) lbl.style.color = "rgba(255,255,255,0.35)";
      }
    });
  }

  // Product catalog select — populate preview & run default condition (New)
  document
    .getElementById("user-prod-select")
    ?.addEventListener("change", function () {
      const freshInv = JSON.parse(localStorage.getItem("inventory")) || [];
      const product = freshInv.find((p) => p.id == this.value);
      if (!product) return;
      let sysPrice = parseFloat(product.price);

      // Check if official store is out of stock for this item
      const officialItem = freshInv.find(p => 
        (p.owner === "System" || (p.owner && p.owner.includes("Admin")) || p.isSeed || p.isCatalog) &&
        p.name === product.name
      );
      if (officialItem && officialItem.quantity <= 0) {
        sysPrice = parseFloat((sysPrice * 1.5).toFixed(2));
      }

      // Store sys price for condition-change calculations
      const hiddenSys = document.getElementById("user-prod-sys-price");
      if (hiddenSys) hiddenSys.value = sysPrice;

      // Fill static preview fields
      const nameEl = document.getElementById("upv-name");
      const catEl = document.getElementById("upv-category");
      const descEl = document.getElementById("upv-desc");
      const suppEl = document.getElementById("upv-supplier");
      const preview = document.getElementById("user-prod-preview");
      if (nameEl) nameEl.textContent = product.name;
      if (catEl) catEl.textContent = "📁 " + product.category;
      if (descEl) descEl.textContent = product.description || "";
      if (suppEl)
        suppEl.textContent = product.supplier ? "📦 " + product.supplier : "";
      if (preview) preview.style.display = "block";

      // Apply currently-selected condition
      const cond =
        document.querySelector('input[name="user-prod-condition"]:checked')
          ?.value || "New";
      refreshPriceUI(sysPrice, cond);
    });

  // Condition radios — update price live when changed
  document
    .querySelectorAll('input[name="user-prod-condition"]')
    .forEach((radio) => {
      radio.addEventListener("change", function () {
        const hiddenSys = document.getElementById("user-prod-sys-price");
        const sysPrice = hiddenSys ? parseFloat(hiddenSys.value) : 0;
        if (sysPrice > 0) refreshPriceUI(sysPrice, this.value);
      });
    });

  // Close buttons
  document
    .getElementById("close-user-product-btn")
    ?.addEventListener("click", () => {
      document.getElementById("user-product-modal").classList.add("hidden");
    });
  document
    .getElementById("close-user-product-btn2")
    ?.addEventListener("click", () => {
      document.getElementById("user-product-modal").classList.add("hidden");
    });

  // Close on backdrop click
  document
    .getElementById("user-product-modal")
    ?.addEventListener("click", function (e) {
      if (e.target === this) this.classList.add("hidden");
    });

  // ── User product form submit ─────────────────────────────────────
  document
    .getElementById("user-product-form")
    ?.addEventListener("submit", (e) => {
      e.preventDefault();
      const selectedId = document.getElementById("user-prod-select")?.value;
      if (!selectedId) {
        alert("Please select a product from the catalog.");
        return;
      }
      // Always look up catalog item fresh from localStorage
      const lsInv = JSON.parse(localStorage.getItem("inventory")) || [];
      const catalogItem =
        lsInv.find((p) => p.id == selectedId) ||
        DEFAULT_PRODUCTS.find((_, i) => 1000 + i == selectedId);
      if (!catalogItem) {
        alert("Product not found. Please reopen the modal and try again.");
        return;
      }

      const condition =
        document.querySelector('input[name="user-prod-condition"]:checked')
          ?.value || "New";
      const purpose =
        document.querySelector('input[name="user-prod-purpose"]:checked')
          ?.value || "For Sale";

      const catalogSysPrice = parseFloat(catalogItem.price);
      const price = parseFloat(
        document.getElementById("user-prod-price").value,
      );
      const qty = parseInt(document.getElementById("user-prod-qty").value);
      const currentUser = localStorage.getItem("currentUser") || "Unknown";
      const profitPer = parseFloat((price - catalogSysPrice).toFixed(2));

      if (isNaN(price) || price <= 0) {
        alert("Please enter a valid selling price.");
        return;
      }
      if (isNaN(qty) || qty < 1) {
        alert("Please enter a valid quantity.");
        return;
      }

      const editId = document.getElementById("user-prod-id").value;
      const signedProfit =
        profitPer >= 0
          ? `+$${profitPer.toFixed(2)}`
          : `-$${Math.abs(profitPer).toFixed(2)}`;

      if (editId) {
        // We are EDITING an existing product!
        const existingProduct = inventory.find((p) => p.id == editId);
        if (existingProduct) {
          existingProduct.name = catalogItem.name;
          existingProduct.description = catalogItem.description || "";
          existingProduct.category = catalogItem.category;
          existingProduct.costPrice = catalogSysPrice;
          existingProduct.price = price;
          existingProduct.quantity = qty;
          existingProduct.supplier = catalogItem.supplier || "N/A";
          existingProduct.purpose = purpose;
          existingProduct.condition = condition;

          logActivity("Edited Product", {
            name: existingProduct.name,
            supplier: existingProduct.supplier,
            amountQty: `Condition: ${condition} | Price: $${price.toFixed(2)} | Qty: ${qty} | ${purpose}`,
          });

          saveInventory();
          if (typeof renderMarket === "function") renderMarket();
          if (typeof renderAdminStore === "function") renderAdminStore();
          document.getElementById("user-product-modal").classList.add("hidden");
          alert(`✅ Product "${existingProduct.name}" successfully updated!`);
        }
      } else {
        // We are ADDING a new product!
        const isAdmin = localStorage.getItem("isAdminSession") === "true";
        const newProduct = {
          id: Date.now(),
          name: catalogItem.name,
          description: catalogItem.description || "",
          category: catalogItem.category,
          costPrice: catalogSysPrice,
          price: price,
          quantity: qty,
          supplier: catalogItem.supplier || "N/A",
          owner: isAdmin ? "System" : currentUser,
          purpose: isAdmin ? "For Sale" : purpose,
          approved: true, // Automatically approved instantly!
          condition: condition,
          listedDate: new Date().toISOString(),
        };

        inventory.push(newProduct);
        saveInventory();
        if (typeof renderMarket === "function") renderMarket();
        if (typeof renderAdminStore === "function") renderAdminStore();

        logActivity("Added New Product", {
          name: newProduct.name,
          supplier: newProduct.supplier,
          amountQty: `Condition: ${condition} | Sell: $${price.toFixed(2)} | Cost: $${catalogSysPrice.toFixed(2)} | Margin: ${signedProfit}/item | Qty: ${qty} | ${purpose}`,
        });

        document.getElementById("user-product-modal").classList.add("hidden");
        const alertMsg = isAdmin
          ? `✅ "${newProduct.name}" successfully added to the Item Stock!`
          : `✅ "${newProduct.name}" successfully purchased and added directly to your inventory! [${condition}]\nSelling at $${price.toFixed(2)} (System: $${catalogSysPrice.toFixed(2)}) — Margin: ${signedProfit}/item.`;
        alert(alertMsg);
      }
    });

  if (clearInventoryBtn) {
    clearInventoryBtn.addEventListener("click", () => {
      const isAdmin = localStorage.getItem("isAdminSession") === "true";
      const cu = localStorage.getItem("currentUser") || "Unknown";
      const msg = isAdmin
        ? "Remove ALL user requests? (Your product catalog is preserved.)"
        : "Remove all YOUR submitted products?";
      if (confirm(msg)) {
        if (isAdmin) {
          // Admin clear = remove only user-submitted requests, keep catalog
          inventory = inventory.filter((p) => p.isCatalog);
        } else {
          // User clear = remove only their own For Sale items, preserving their private "To Keep" inventory vault!
          inventory = inventory.filter((p) => p.owner !== cu || p.purpose !== "For Sale");
        }
        localStorage.setItem("inventory", JSON.stringify(inventory));
        renderInventory();
        logActivity("Cleared Requests", {
          name: isAdmin ? "All user requests" : `${cu}'s items`,
          supplier: "N/A",
          amountQty: "N/A",
        });
      }
    });
  }

  document.getElementById("close-modal-btn")?.addEventListener("click", () => {
    productModal.classList.add("hidden");
  });

  document.getElementById("close-stock-btn")?.addEventListener("click", () => {
    stockModal.classList.add("hidden");
  });

  document.getElementById("close-buy-btn")?.addEventListener("click", () => {
    buyModal.classList.add("hidden");
  });

  // Form Submits
  document.getElementById("product-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("prod-id").value;
    const selectedCategory = document.getElementById("prod-category").value;
    const selectedPurpose =
      document.querySelector('input[name="prod-purpose"]:checked')?.value ||
      "For Sale";
    const product = {
      id: id ? parseInt(id) : Date.now(),
      name:
        document.getElementById("prod-name").value.trim() || selectedCategory,
      description:
        document.getElementById("prod-description").value.trim() || "",
      category: selectedCategory,
      costPrice:
        parseFloat(document.getElementById("prod-cost-price").value) || 0,
      price: parseFloat(document.getElementById("prod-price").value),
      quantity: parseInt(document.getElementById("prod-quantity").value),
      supplier: document.getElementById("prod-supplier").value,
      owner: localStorage.getItem("currentUser") || "Unknown",
      purpose: selectedPurpose,
      approved: true, // Automatically approved instantly!
    };

    if (id) {
      // Edit
      const index = inventory.findIndex((p) => p.id == id);
      if (index !== -1) {
        product.approved = inventory[index].approved; // Preserve approval status
        inventory[index] = product;
        logActivity("Edited Product", {
          name: product.name,
          supplier: product.supplier,
          amountQty: `$${product.price} / ${product.quantity} qty`,
        });
      }
    } else {
      // Add
      inventory.push(product);
      logActivity("Added New Product", {
        name: product.name,
        supplier: product.supplier,
        amountQty: `$${product.price} / ${product.quantity} qty`,
      });
    }

    productModal.classList.add("hidden");
    saveInventory();
  });

  document.getElementById("stock-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("stock-prod-id").value;
    const amount = parseInt(document.getElementById("stock-amount").value);
    const type = document.querySelector(
      'input[name="stock-type"]:checked',
    ).value;

    const index = inventory.findIndex((p) => p.id == id);
    if (index !== -1) {
      if (type === "in") {
        inventory[index].quantity += amount;
        logActivity("Stock IN", {
          name: inventory[index].name,
          supplier: inventory[index].supplier,
          amountQty: `+${amount} qty (Total Val: $${(amount * inventory[index].price).toFixed(2)})`,
        });
      } else if (type === "out") {
        if (inventory[index].quantity >= amount) {
          inventory[index].quantity -= amount;
          logActivity("Stock OUT (Used/Sold)", {
            name: inventory[index].name,
            supplier: inventory[index].supplier,
            amountQty: `-${amount} qty (Total Val: $${(amount * inventory[index].price).toFixed(2)})`,
          });
        } else {
          alert("Not enough stock to remove!");
          return;
        }
      }
      saveInventory();
      stockModal.classList.add("hidden");
    }
  });

  document.getElementById("buy-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("buy-prod-id").value;
    const amount = parseInt(document.getElementById("buy-amount").value);
    const currentUser = localStorage.getItem("currentUser") || "Unknown";

    const marketIndex = inventory.findIndex((p) => p.id == id);
    if (marketIndex !== -1) {
      const marketItem = inventory[marketIndex];

      if (amount > marketItem.quantity) {
        alert("Not enough stock available from seller!");
        return;
      }

      // Deduct from seller
      marketItem.quantity -= amount;

      // Find if current user already has this identical item (same category, price, supplier, and purpose === "To Keep")
      const myIndex = inventory.findIndex(
        (p) =>
          p.owner === currentUser &&
          p.category === marketItem.category &&
          p.price === marketItem.price &&
          p.purpose === "To Keep",
      );

      if (myIndex !== -1) {
        inventory[myIndex].quantity += amount;
      } else {
        inventory.push({
          id: Date.now(),
          name: marketItem.name,
          description: marketItem.description || "",
          category: marketItem.category,
          price: marketItem.price,
          quantity: amount,
          supplier: marketItem.supplier,
          owner: currentUser,
          purpose: "To Keep", // Explicitly tag as owned vault asset
          condition: marketItem.condition || "New",
        });
      }

      const total = (amount * marketItem.price).toFixed(2);
      const receiptNo = "RCP-" + Date.now().toString().slice(-8);
      const now = new Date();

      // Log buy transaction (buyer side)
      logActivity("🛒 Bought from Market", {
        name: marketItem.name,
        supplier: marketItem.supplier,
        amountQty: `Qty: ${amount} | Unit: $${parseFloat(marketItem.price).toFixed(2)} | Total: $${total} | Seller: ${marketItem.owner || "System"} | Ref: ${receiptNo}`,
      });

      // Log sale transaction (seller side) — separate entry
      logActivity("💰 Item Sold (Market)", {
        name: marketItem.name,
        supplier: marketItem.supplier,
        amountQty: `Qty Sold: ${amount} | Unit: $${parseFloat(marketItem.price).toFixed(2)} | Total: $${total} | Buyer: ${currentUser} | Ref: ${receiptNo}`,
      }, marketItem.owner || "System");

      // Delete user's product if it is fully sold out (do not delete official stock)
      const isOfficial = marketItem && (marketItem.owner === "System" || (marketItem.owner && marketItem.owner.includes("Admin")) || marketItem.isSeed || marketItem.isCatalog);
      if (marketItem && marketItem.quantity <= 0 && !isOfficial) {
        inventory.splice(marketIndex, 1);
      }

      // Record this purchase in system/admin store purchases if it's an official item
      if (isOfficial) {
        const allPurchases = JSON.parse(localStorage.getItem("purchases") || "[]");
        allPurchases.push({
          id: Date.now() + Math.random(),
          name: marketItem.name,
          price: parseFloat(marketItem.price),
          qty: amount,
          buyer: currentUser,
          seller: marketItem.owner || "System",
          date: new Date().toISOString(),
          ref: receiptNo
        });
        localStorage.setItem("purchases", JSON.stringify(allPurchases));
      }

      saveInventory();
      renderMarket();
      if (typeof window.renderUserInventory === "function") window.renderUserInventory();
      buyModal.classList.add("hidden");

      // Show receipt
      showReceipt({
        receiptNo,
        date: now.toLocaleString(),
        buyer: currentUser,
        seller: marketItem.owner || "System",
        item: marketItem.name,
        category: marketItem.category,
        unitPrice: parseFloat(marketItem.price).toFixed(2),
        qty: amount,
        total,
      });
    }
  });

  // --- Receipt Functions ---
  window.showReceipt = function (data) {
    document.getElementById("rcpt-no").textContent = data.receiptNo;
    document.getElementById("rcpt-date").textContent = data.date;
    document.getElementById("rcpt-buyer").textContent = data.buyer;
    document.getElementById("rcpt-seller").textContent = data.seller;
    document.getElementById("rcpt-item").textContent = data.item;
    document.getElementById("rcpt-category").textContent = data.category;
    document.getElementById("rcpt-unit-price").textContent =
      "$" + data.unitPrice;
    document.getElementById("rcpt-qty").textContent = data.qty;
    document.getElementById("rcpt-total").textContent = "$" + data.total;
    document.getElementById("receipt-modal").classList.remove("hidden");
  };

  window.closeReceipt = function () {
    document.getElementById("receipt-modal").classList.add("hidden");

    // Automatically navigate the user to the "My Inventory" view to show them the item was successfully added!
    const myInvNavBtn = document.querySelector('a[data-view="user-inventory-view"]');
    if (myInvNavBtn) {
      myInvNavBtn.click();
    }
  };

  window.printReceipt = function () {
    const content = document.getElementById("receipt-content").innerHTML;
    const win = window.open("", "_blank", "width=420,height=600");
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Purchase Receipt</title>
        <style>
          body { font-family: 'Courier New', monospace; background: #1a1a2e; color: white; padding: 30px; max-width: 380px; margin: 0 auto; }
          * { box-sizing: border-box; }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 400);
  };

  // Close receipt on background click
  document
    .getElementById("receipt-modal")
    ?.addEventListener("click", function (e) {
      if (e.target === this) closeReceipt();
    });

  document.getElementById("inventory-search")?.addEventListener("input", () => {
    renderInventory();
  });

  document
    .getElementById("inventory-filter")
    ?.addEventListener("change", () => {
      renderInventory();
    });

  // --- Admin Logs Rendering ---
  function renderAdminLogs() {
    const tbody = document.getElementById("admin-logs-tbody");
    if (!tbody) return;
    const logs = JSON.parse(localStorage.getItem("activityLogs")) || [];
    const search =
      document.getElementById("admin-search")?.value.toLowerCase() || "";

    tbody.innerHTML = "";
    [...logs].reverse().forEach((log) => {
      if (
        search &&
        !log.user.toLowerCase().includes(search) &&
        !log.itemName.toLowerCase().includes(search)
      )
        return;

      const tr = document.createElement("tr");

      // Color-code action badges
      let actionColor = "rgba(255,255,255,0.1)";
      let actionTextColor = "white";
      if (log.action.includes("Bought")) {
        actionColor = "rgba(0,176,155,0.25)";
        actionTextColor = "#00b09b";
      } else if (log.action.includes("Sold")) {
        actionColor = "rgba(150,201,61,0.25)";
        actionTextColor = "#96c93d";
      } else if (log.action.includes("Added")) {
        actionColor = "rgba(79,172,254,0.2)";
        actionTextColor = "#4facfe";
      } else if (
        log.action.includes("Deleted") ||
        log.action.includes("Cleared")
      ) {
        actionColor = "rgba(231,76,60,0.2)";
        actionTextColor = "#e74c3c";
      } else if (log.action.includes("Stock IN")) {
        actionColor = "rgba(46,204,113,0.2)";
        actionTextColor = "#2ecc71";
      } else if (log.action.includes("Stock OUT")) {
        actionColor = "rgba(243,156,18,0.2)";
        actionTextColor = "#f39c12";
      }

      tr.innerHTML = `
                <td style="font-size:0.85rem;">${new Date(log.date).toLocaleString()}</td>
                <td style="color: #ff9f43; font-weight: bold;">${log.user}</td>
                <td><span style="background: ${actionColor}; color: ${actionTextColor}; padding: 5px 10px; border-radius: 5px; font-weight:600; font-size:0.85rem; white-space:nowrap;">${log.action}</span></td>
                <td><strong>${log.itemName}</strong></td>
                <td style="opacity:0.8;">${log.supplier}</td>
                <td style="font-size:0.82rem; color:rgba(255,255,255,0.85);">${log.amountQty}</td>
            `;
      tbody.appendChild(tr);
    });
  }

  document
    .getElementById("admin-search")
    ?.addEventListener("input", renderAdminLogs);

  document.getElementById("clear-logs-btn")?.addEventListener("click", () => {
    if (confirm("Are you sure you want to clear ALL audit logs?")) {
      localStorage.removeItem("activityLogs");
      renderAdminLogs();
    }
  });

  // Initial render
  renderInventory();
  renderAdminLogs();

  // --- Purpose Modal (Items to Keep / For Sale) ---
  window.openPurposeModal = function (purpose) {
    const inventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const currentUser = localStorage.getItem("currentUser") || "Unknown";
    const isAdmin = localStorage.getItem("isAdminSession") === "true";
    const tbody = document.getElementById("purpose-modal-tbody");
    const title = document.getElementById("purpose-modal-title");
    const modal = document.getElementById("purpose-modal");

    const isKeep = purpose === "To Keep";
    title.textContent = isKeep ? "🗂️ Items to Keep" : "🏷️ Items for Sale";
    title.style.color = isKeep ? "#f39c12" : "#96c93d";

    const filtered = inventory.filter((p) => {
      if (currentUser !== "Admin Richard" && p.owner !== currentUser)
        return false;
      return p.purpose === purpose;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; opacity:0.5; padding: 30px;">No items found.</td></tr>`;
    } else {
      tbody.innerHTML = filtered
        .map((p) => {
          let stockColor = "";
          let stockText = p.quantity;
          if (p.quantity === 0) {
            stockColor = "color:#e74c3c;";
            stockText = "0 (Out)";
          } else if (p.quantity < 10) {
            stockColor = "color:#f1c40f;";
          }

          // Show edit/delete only to the owner or admin
          const canEdit = isAdmin || p.owner === currentUser;
          const actions = canEdit
            ? `<button class="action-btn btn-edit"
                 onclick="editFromPurpose(${p.id}, '${purpose}')"
                 style="margin-right:4px;">Edit</button>
               <button class="action-btn btn-delete"
                 onclick="deleteFromPurpose(${p.id}, '${purpose}')">Del</button>`
            : `<span style="opacity:.35;font-size:.75rem;">—</span>`;

          return `<tr>
                    <td style="font-size:.8rem;color:rgba(255,255,255,0.5);">#${p.id}</td>
                    <td><span style="color:#4facfe;font-weight:600;font-size:.85rem;">${p.owner || "Unknown"}</span></td>
                    <td><strong>${p.name}</strong><br><small style="color:rgba(255,255,255,0.5)">${p.supplier}</small></td>
                    <td>${p.category}</td>
                    <td>$${parseFloat(p.price).toFixed(2)}</td>
                    <td style="${stockColor}">${stockText}</td>
                    <td>${actions}</td>
                </tr>`;
        })
        .join("");
    }

    modal.classList.remove("hidden");
  };

  // Open edit modal from purpose modal
  window.editFromPurpose = function (id, purpose) {
    closePurposeModal();
    editProduct(id);
  };

  // Delete from purpose modal then refresh it
  window.deleteFromPurpose = function (id, purpose) {
    if (!confirm("Delete this item?")) return;
    const inv = JSON.parse(localStorage.getItem("inventory")) || [];
    const updated = inv.filter((p) => p.id != id);
    inventory = updated;
    localStorage.setItem("inventory", JSON.stringify(inventory));
    renderInventory();
    openPurposeModal(purpose); // refresh the modal in place
  };

  window.closePurposeModal = function () {
    document.getElementById("purpose-modal").classList.add("hidden");
  };

  // Close purpose modal on background click
  document
    .getElementById("purpose-modal")
    ?.addEventListener("click", function (e) {
      if (e.target === this) closePurposeModal();
    });

  // =============================================
  //  SETTINGS PAGE LOGIC
  // =============================================

  const SETTINGS_KEY = "myapp_settings";

  const defaultSettings = {
    appName: "MyApp",
    language: "en",
    timezone: "Asia/Manila",
    dateFormat: "MM/DD/YYYY",
    theme: "dark",
    accentColor: "#4facfe",
    blur: 20,
    opacity: 10,
  };

  function loadSettings() {
    return Object.assign(
      {},
      defaultSettings,
      JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}"),
    );
  }

  window.saveSettings = function () {
    const s = {
      appName:
        document.getElementById("setting-app-name")?.value ||
        defaultSettings.appName,
      language: document.getElementById("lang-en")?.classList.contains("active")
        ? "en"
        : "fil",
      timezone:
        document.getElementById("setting-timezone")?.value ||
        defaultSettings.timezone,
      dateFormat:
        document.getElementById("setting-dateformat")?.value ||
        defaultSettings.dateFormat,
      theme: localStorage.getItem("_tempTheme") || defaultSettings.theme,
      accentColor:
        localStorage.getItem("_tempAccent") || defaultSettings.accentColor,
      blur: parseInt(document.getElementById("blur-slider")?.value ?? 20),
      opacity: parseInt(document.getElementById("opacity-slider")?.value ?? 10),
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  };

  // ── Change Password Reset Logic ─────────────────────────────────
  window.handleSettingChangePassword = function (e) {
    e.preventDefault();
    const userId = document.getElementById("setting-pwd-username")?.value.trim();
    const newPassword = document.getElementById("setting-pwd-new")?.value;

    if (!userId || !newPassword) {
      alert("Please fill in both fields.");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || {};
    let accountKey = null;

    // 1. Direct search by Key (email/username)
    if (users[userId]) {
      accountKey = userId;
    } else {
      // 2. Case-insensitive search or search by name property
      const searchLower = userId.toLowerCase();
      for (const [key, val] of Object.entries(users)) {
        if (key.toLowerCase() === searchLower || (val.name && val.name.toLowerCase() === searchLower)) {
          accountKey = key;
          break;
        }
      }
    }

    if (accountKey) {
      users[accountKey].password = newPassword;
      localStorage.setItem("users", JSON.stringify(users));

      // Clear fields
      document.getElementById("setting-pwd-username").value = "";
      document.getElementById("setting-pwd-new").value = "";

      logActivity("Password Reset Successful", {
        name: users[accountKey].name || accountKey,
        supplier: "Settings Reset",
        amountQty: `Password updated for ${accountKey}`,
      });

      alert(`Success! Password for user "${users[accountKey].name || accountKey}" has been successfully updated.`);
    } else {
      alert(`Error: Username or Account ID "${userId}" was not found!`);
    }
  };

  window.showSettingsSaved = function () {
    const msg = document.getElementById("settings-saved-msg");
    if (!msg) return;
    msg.style.display = "block";
    setTimeout(() => {
      msg.style.display = "none";
    }, 2500);
  };

  window.resetSettings = function () {
    if (!confirm("Reset all settings to default?")) return;
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem("_tempTheme");
    localStorage.removeItem("_tempAccent");
    applySettingsToPage(defaultSettings);
    populateSettingsUI(defaultSettings);
    showSettingsSaved();
  };

  // --- App Name ---
  window.applyAppName = function () {
    const val = document.getElementById("setting-app-name")?.value.trim();
    if (val) {
      document.querySelector(".sidebar h2").textContent = val;
      document.title = val;
      saveSettings();
    }
  };

  // --- Language ---
  const translations = {
    en: {
      dashboard: "Dashboard",
      profile: "Profile",
      settings: "Settings",
      inventory: "PC Parts",
      market: "Global Market",
      logout: "Logout",
      welcome: "Welcome",
      overview: "Here is your overview for today.",
    },
    fil: {
      dashboard: "Dashboard",
      profile: "Profil",
      settings: "Mga Setting",
      inventory: "PC Parts",
      market: "Pandaigdigang Palengke",
      logout: "Mag-logout",
      welcome: "Maligayang pagdating",
      overview: "Narito ang iyong pangkalahatang-ideya ngayon.",
    },
  };

  window.setLanguage = function (lang) {
    document
      .getElementById("lang-en")
      ?.classList.toggle("active", lang === "en");
    document
      .getElementById("lang-fil")
      ?.classList.toggle("active", lang === "fil");
    localStorage.setItem(
      "_tempTheme",
      localStorage.getItem("_tempTheme") || defaultSettings.theme,
    );

    const t = translations[lang] || translations.en;
    const navBtns = document.querySelectorAll(".nav-btn");
    navBtns.forEach((btn) => {
      const view = btn.getAttribute("data-view");
      if (view === "dashboard-view") {
        btn.innerHTML = `<div class="cyber-dash-pulse sidebar-size"><div class="dash-bar bar-1"></div><div class="dash-bar bar-2"></div><div class="dash-bar bar-3"></div></div> ${t.dashboard}`;
      }
      else if (view === "profile-view") {
        btn.innerHTML = `<div class="cyber-profile-radar sidebar-size"><div class="radar-dot"></div><div class="radar-pulse"></div></div> ${t.profile}`;
      }
      else if (view === "settings-view") {
        btn.innerHTML = `<div class="cyber-gear sidebar-size"><div class="gear-tooth"></div><div class="gear-tooth"></div><div class="gear-tooth"></div><div class="gear-tooth"></div><div class="gear-inner"></div></div> ${t.settings}`;
      }
      else if (view === "inventory-view") {
        const isAdmin = localStorage.getItem("isAdminSession") === "true";
        if (isAdmin) {
          const text = lang === "fil" ? "Mga Kahilingan ng User" : "User Requests";
          btn.innerHTML = `<div class="cyber-cart-pulse" style="width: 20px; height: 20px; position: relative; display: flex; align-items: center; justify-content: center; margin-right: 6px;"><span style="font-size: 1.15rem;">📥</span></div> ${text}`;
        } else {
          btn.innerHTML = `<div class="cyber-cart-pulse" style="width: 20px; height: 20px; position: relative; display: flex; align-items: center; justify-content: center; margin-right: 6px;"><span style="font-size: 1.15rem;">🏪</span></div> Item Stock`;
        }
      }
      else if (view === "admin-store-view") {
        const isAdmin = localStorage.getItem("isAdminSession") === "true";
        if (isAdmin) {
          const text = lang === "fil" ? "Tindahan ng Admin" : "Admin Store";
          btn.innerHTML = `<i class="ph-bold ph-storefront" style="font-size: 1.15rem; margin-right: 6px;"></i> ${text}`;
        } else {
          btn.innerHTML = `<i class="ph-bold ph-storefront" style="font-size: 1.15rem; margin-right: 6px;"></i> Item Stock`;
        }
      }
      else if (view === "user-inventory-view") {
        btn.innerHTML = `<div class="cyber-vault-pulse"><div class="vault-box"></div><div class="vault-indicator"></div></div> My Inventory`;
      }
      else if (view === "market-view") {
        btn.innerHTML = `<div class="cyber-globe sidebar-size"><div class="globe-ring ring-lat"></div><div class="globe-ring ring-lon-1"></div><div class="globe-ring ring-lon-2"></div></div> ${t.market}`;
      }
    });
    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) logoutBtn.textContent = t.logout;

    const overviewP = document.querySelector("#dashboard-view header p");
    if (overviewP) overviewP.textContent = t.overview;

    saveSettings();
  };

  // --- Date/Time Preview ---
  window.previewDateTime = function () {
    const fmt = document.getElementById("setting-dateformat")?.value;
    const tz =
      document.getElementById("setting-timezone")?.value || "Asia/Manila";
    const now = new Date();
    let preview = "";
    try {
      if (fmt === "long") {
        preview =
          now.toLocaleDateString("en-US", {
            timeZone: tz,
            year: "numeric",
            month: "long",
            day: "numeric",
          }) +
          " " +
          now.toLocaleTimeString("en-US", {
            timeZone: tz,
            hour: "2-digit",
            minute: "2-digit",
          });
      } else if (fmt === "YYYY-MM-DD") {
        const d = new Date(now.toLocaleString("en-US", { timeZone: tz }));
        preview =
          `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` +
          " " +
          d.toLocaleTimeString("en-US", {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
          });
      } else if (fmt === "DD/MM/YYYY") {
        const d = new Date(now.toLocaleString("en-US", { timeZone: tz }));
        preview =
          `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}` +
          " " +
          d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      } else {
        const d = new Date(now.toLocaleString("en-US", { timeZone: tz }));
        preview =
          `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}` +
          " " +
          d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      }
    } catch (e) {
      preview = now.toLocaleString();
    }
    const el = document.getElementById("datetime-preview");
    if (el) el.textContent = "Preview: " + preview;
  };

  // --- Theme ---
  window.setTheme = function (theme) {
    localStorage.setItem("_tempTheme", theme);
    document
      .querySelectorAll(".theme-card")
      .forEach((c) => c.classList.remove("active-theme"));
    document.getElementById("theme-" + theme)?.classList.add("active-theme");
    document.body.classList.remove("theme-light", "theme-dark", "theme-custom");
    document.body.classList.add("theme-" + theme);
    const customRow = document.getElementById("custom-color-row");
    if (customRow)
      customRow.style.display = theme === "custom" ? "flex" : "none";
    saveSettings();
  };

  // --- Accent Color ---
  window.setAccent = function (color) {
    localStorage.setItem("_tempAccent", color);
    document.documentElement.style.setProperty("--accent", color);
    const glowColor = color.startsWith("#") && color.length === 7 ? color + "33" : "rgba(79, 172, 254, 0.2)";
    document.documentElement.style.setProperty("--accent-glow", glowColor);
    // Apply to primary-btn, links, sidebar title, stat labels
    document.querySelectorAll(".primary-btn").forEach((el) => {
      el.style.background = `linear-gradient(135deg, ${color}, ${color}cc)`;
    });
    document
      .querySelectorAll(".sidebar h2, .settings-section-title, th")
      .forEach((el) => {
        el.style.color = color;
      });
    document.querySelectorAll(".color-preset").forEach((el) => {
      el.classList.remove("selected");
      if (
        el.style.background === color ||
        (el.title && color.toLowerCase().includes(el.title.toLowerCase()))
      ) {
        el.classList.add("selected");
      }
    });
    // Update color picker
    const picker = document.getElementById("custom-color-picker");
    if (picker) picker.value = color;
    saveSettings();
  };

  // --- Blur ---
  window.applyBlur = function (val) {
    document.getElementById("blur-value").textContent = val + "px";
    document
      .querySelectorAll(".dashboard-container, .form-container, .modal-content")
      .forEach((el) => {
        el.style.backdropFilter = `blur(${val}px)`;
        el.style.webkitBackdropFilter = `blur(${val}px)`;
      });
    saveSettings();
  };

  // --- Opacity ---
  window.applyOpacity = function (val) {
    document.getElementById("opacity-value").textContent = val + "%";
    const alpha = (val / 100).toFixed(2);
    document
      .querySelectorAll(".dashboard-container, .form-container")
      .forEach((el) => {
        el.style.background = `rgba(255,255,255,${alpha})`;
      });
    saveSettings();
  };

  // --- Apply all settings to page ---
  function applySettingsToPage(s) {
    // App name
    if (s.appName) {
      const sidebarTitle = document.querySelector(".sidebar h2");
      if (sidebarTitle) sidebarTitle.textContent = s.appName;
      document.title = s.appName;
    }
    // Language
    setLanguage(s.language || "en");
    // Theme
    setTheme(s.theme || "dark");
    // Accent
    if (s.accentColor) setAccent(s.accentColor);
    // Blur
    applyBlur(s.blur ?? 20);
    // Opacity
    applyOpacity(s.opacity ?? 10);
  }

  function populateSettingsUI(s) {
    const appNameEl = document.getElementById("setting-app-name");
    if (appNameEl) appNameEl.value = s.appName || "";

    const tzEl = document.getElementById("setting-timezone");
    if (tzEl) tzEl.value = s.timezone || "Asia/Manila";

    const dfEl = document.getElementById("setting-dateformat");
    if (dfEl) {
      dfEl.value = s.dateFormat || "MM/DD/YYYY";
      previewDateTime();
    }

    const blurEl = document.getElementById("blur-slider");
    if (blurEl) {
      blurEl.value = s.blur ?? 20;
      document.getElementById("blur-value").textContent = (s.blur ?? 20) + "px";
    }

    const opEl = document.getElementById("opacity-slider");
    if (opEl) {
      opEl.value = s.opacity ?? 10;
      document.getElementById("opacity-value").textContent =
        (s.opacity ?? 10) + "%";
    }

    document
      .querySelectorAll(".theme-card")
      .forEach((c) => c.classList.remove("active-theme"));
    document
      .getElementById("theme-" + (s.theme || "dark"))
      ?.classList.add("active-theme");

    const customRow = document.getElementById("custom-color-row");
    if (customRow)
      customRow.style.display = s.theme === "custom" ? "flex" : "none";

    const picker = document.getElementById("custom-color-picker");
    if (picker && s.accentColor) picker.value = s.accentColor;
  }

  // --- Initialize settings on page load ---
  if (document.getElementById("settings-view")) {
    const s = loadSettings();
    applySettingsToPage(s);
    populateSettingsUI(s);
    previewDateTime();
    // Update preview when timezone changes
    document
      .getElementById("setting-timezone")
      ?.addEventListener("change", previewDateTime);
  }
  // --- Profile Image Upload Function ---
  window.handleProfileUpload = function (event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      const dataUrl = e.target.result;
      const cu = localStorage.getItem("currentUser") || "Unknown";
      localStorage.setItem(`profile_pic_${cu}`, dataUrl);
      // Update UI immediately
      const img = document.getElementById("profile-img-preview");
      const initial = document.getElementById("profile-img-initial");
      if (img && initial) {
        img.src = dataUrl;
        img.style.display = "block";
        initial.style.display = "none";
      }
    };
    reader.readAsDataURL(file);
  };

  // --- Dashboard Rendering ---
  window.renderDashboard = function () {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;

    // Parse inventory and logs
    const currentInventory = JSON.parse(localStorage.getItem("inventory")) || [];
    const logs = JSON.parse(localStorage.getItem("activityLogs")) || [];

    // Calculate stats
    let itemsSale = 0;
    let itemsKeep = 0;
    let totalRevenue = 0;
    let totalSpend = 0;

    currentInventory.forEach(item => {
      if (item.owner === currentUser && item.quantity > 0) {
        if (item.purpose === "For Sale") itemsSale++;
        if (item.purpose === "To Keep") itemsKeep++;
        
        // Total Spent = costPrice (capital) * quantity
        // If costPrice is not defined, fallback to price as an estimate
        totalSpend += ((item.costPrice || item.price) * item.quantity);
        
        // Potential Revenue = price (potential revenue if sold) * quantity
        totalRevenue += (item.price * item.quantity);
      }
    });

    let estProfit = totalRevenue - totalSpend;

    // Update DOM elements
    const profitEl = document.getElementById("dash-total-profit");
    if (profitEl) profitEl.textContent = `$${estProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const spentDetailEl = document.getElementById("dash-spent-detail");
    if (spentDetailEl) spentDetailEl.textContent = `$${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const spendEl = document.getElementById("dash-total-spend");
    if (spendEl) spendEl.textContent = `$${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const saleEl = document.getElementById("dash-items-sale");
    if (saleEl) saleEl.textContent = itemsSale;

    const keepEl = document.getElementById("dash-items-keep");
    if (keepEl) keepEl.textContent = itemsKeep;

    // Render Recent Activity
    const recentActivityContainer = document.getElementById("dash-recent-activity");
    if (recentActivityContainer) {
      const userLogs = logs.filter(log => log.user === currentUser).reverse().slice(0, 5);
      if (userLogs.length === 0) {
        recentActivityContainer.innerHTML = `<p style="color: rgba(255,255,255,0.6)">No recent activity.</p>`;
      } else {
        let html = "";
        userLogs.forEach(log => {
          const date = new Date(log.date).toLocaleDateString() + " " + new Date(log.date).toLocaleTimeString();

          // Color mapping depending on log action type
          let accentColor = "#4facfe"; // cyan/blue default
          let logIcon = "📋";
          const actionLower = log.action.toLowerCase();

          if (actionLower.includes("purchased") || actionLower.includes("bought") || actionLower.includes("sourced")) {
            accentColor = "#2ecc71"; // green for buy
            logIcon = "📥";
          } else if (actionLower.includes("listed") || actionLower.includes("selling") || actionLower.includes("sold")) {
            accentColor = "#a855f7"; // purple for sell
            logIcon = "📤";
          } else if (actionLower.includes("profile") || actionLower.includes("updated")) {
            accentColor = "#ff9f43"; // orange for profile edits
            logIcon = "⚙️";
          } else if (actionLower.includes("clear") || actionLower.includes("deleted")) {
            accentColor = "#e74c3c"; // red for deletions
            logIcon = "⚠️";
          }

          html += `
                <div class="profile-pill-capsule" style="padding: 12px 16px; margin-bottom: 12px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-left: 3px solid ${accentColor}; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; transition: all 0.3s ease; box-shadow: inset 0 1px 0 rgba(255,255,255,0.02);" onmouseover="this.style.background='rgba(255,255,255,0.05)'; this.style.transform='translateX(4px)'" onmouseout="this.style.background='rgba(255,255,255,0.02)'; this.style.transform='translateX(0)'">
                    <div>
                        <div style="font-size: 0.85rem; color: white; font-weight: 700; display: flex; align-items: center; gap: 8px;">
                            <span>${logIcon}</span> ${log.action}
                        </div>
                        <div style="font-size: 0.8rem; color: rgba(255,255,255,0.5); margin-top: 4px;">
                            Item: <span style="color: ${accentColor}; font-weight: 600;">${log.itemName}</span>
                        </div>
                    </div>
                    <div style="font-size: 0.72rem; color: rgba(255,255,255,0.4); text-align: right; font-family: monospace;">
                        ${date}
                    </div>
                </div>`;
        });
        recentActivityContainer.innerHTML = html;
      }
    }
  };

  // Initial render if dashboard is active
  if (document.getElementById("dashboard-view") && !document.getElementById("dashboard-view").classList.contains("hidden")) {
    window.renderDashboard();
  }

  // --- Admin Users Rendering ---
  window.renderAdminUsers = function () {
    const users = JSON.parse(localStorage.getItem("users")) || {};
    const tbody = document.getElementById("admin-users-tbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    let hasUsers = false;

    for (const [email, data] of Object.entries(users)) {
      hasUsers = true;
      const tr = document.createElement("tr");
      tr.innerHTML = `
              <td><span style="cursor:pointer; color: #4facfe; text-decoration: underline;" onclick="window.openUserProfile('${data.name}', '${email}')" title="Click to view profile">${data.name || "N/A"}</span></td>
              <td>${email}</td>
              <td>${data.age || "N/A"}</td>
              <td>${data.dob || "N/A"}</td>
              <td style="color:#00f2fe;font-weight:700;">${data.gcash || "N/A"}</td>
              <td style="font-family: monospace;">${data.password || "N/A"}</td>
              <td>
                <div style="display: flex; gap: 8px; justify-content: center; align-items: center;">
                  <button onclick="window.openUserProfile('${data.name}', '${email}')" style="background: rgba(0, 242, 254, 0.15); border: 1px solid rgba(0, 242, 254, 0.3); color: #00f2fe; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: bold; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='rgba(0, 242, 254, 0.3)'" onmouseout="this.style.background='rgba(0, 242, 254, 0.15)'" title="View User Profile">
                    👁️ View Profile
                  </button>
                  <button onclick="window.impersonateUser('${email}')" style="background: rgba(46, 204, 113, 0.15); border: 1px solid rgba(46, 204, 113, 0.3); color: #2ecc71; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: bold; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='rgba(46, 204, 113, 0.3)'" onmouseout="this.style.background='rgba(46, 204, 113, 0.15)'" title="Login as this user">
                    🔑 Login
                  </button>
                </div>
              </td>
          `;
      tbody.appendChild(tr);
    }

    if (!hasUsers) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px; color: rgba(255,255,255,0.6)">No users registered yet.</td></tr>`;
    }
  };

  // --- Admin Impersonate User ---
  window.impersonateUser = function (email) {
    if (confirm("Are you sure you want to log in as this user? You will be logged out of the admin session.")) {
      const users = JSON.parse(localStorage.getItem("users")) || {};
      if (users[email]) {
        localStorage.setItem("currentUser", users[email].name);
        localStorage.setItem("isAdminSession", "false");
        window.location.href = "dashboard.html";
      }
    }
  };

  // --- User Profile Details Modal Handler ---
  window.openUserProfile = function (username, email) {
    const modal = document.getElementById("user-profile-modal");
    if (!modal) return;

    // Fetch user details from DB
    const users = JSON.parse(localStorage.getItem("users")) || {};
    let userDetails = null;
    let foundEmail = email;

    if (email) {
      userDetails = users[email];
    } else {
      // Find by username if email is not passed
      for (const [e, data] of Object.entries(users)) {
        if (data.name === username) {
          userDetails = data;
          foundEmail = e;
          break;
        }
      }
    }

    if (!userDetails) {
      // Fallback if not registered (e.g. System or Admin)
      userDetails = { name: username, age: "N/A", dob: "N/A", gcash: "N/A" };
    }

    // Load profile info (bio details)
    const profileInfo = JSON.parse(localStorage.getItem("profile_info_" + username)) || {
      fullName: username,
      gmail: foundEmail || (username.toLowerCase().replace(/\s+/g, "") + "@gmail.com"),
      phone: "+63 900 000 0000",
      location: "Manila, Philippines",
      gcash: userDetails.gcash || "N/A"
    };

    // Profile Pic
    const savedProfileImg = localStorage.getItem(`profile_pic_${username}`) || "";
    const avatarEl = document.getElementById("m-profile-avatar");
    if (avatarEl) {
      if (savedProfileImg) {
        avatarEl.innerHTML = `<img src="${savedProfileImg}" style="width:100%;height:100%;object-fit:cover;" alt="">`;
      } else {
        avatarEl.innerHTML = `<span style="font-family:'Outfit',sans-serif;">${username.charAt(0).toUpperCase()}</span>`;
      }
    }

    // Set textual details
    document.getElementById("m-profile-name").textContent = username;
    document.getElementById("m-profile-email").textContent = profileInfo.gmail || foundEmail || "N/A";
    document.getElementById("m-profile-gcash").textContent = profileInfo.gcash || userDetails.gcash || "N/A";
    document.getElementById("m-profile-dob-age").textContent = `${userDetails.dob || "N/A"} (${userDetails.age || "N/A"} y/o)`;
    document.getElementById("m-profile-location").textContent = profileInfo.location || "Manila, Philippines";

    // Set role badge
    const isAdmin = username === "Admin Richard" || foundEmail === "admin@gmail.com";
    document.getElementById("m-profile-role").innerHTML = isAdmin
      ? `<span style="background:rgba(255,79,79,0.15);color:#ff4f4f;padding:2px 8px;border-radius:20px;font-size:0.68rem;font-weight:700;border:1px solid rgba(255,79,79,0.25);">SYS ADMIN</span>`
      : `<span style="background:rgba(79,172,254,0.15);color:#00f2fe;padding:2px 8px;border-radius:20px;font-size:0.68rem;font-weight:700;border:1px solid rgba(79,172,254,0.25);">PRO SELLER</span>`;

    // Impersonate button container (if current user is admin and viewing a non-admin user)
    const currentIsAdmin = localStorage.getItem("isAdminSession") === "true";
    const impersonateBtnContainer = document.getElementById("m-profile-impersonate-btn-container");
    if (impersonateBtnContainer) {
      if (currentIsAdmin && !isAdmin && foundEmail) {
        impersonateBtnContainer.innerHTML = `
          <button class="action-btn" onclick="window.impersonateUser('${foundEmail}')" style="padding: 8px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: bold; background: rgba(79,172,254,0.15); border: 1px solid rgba(79,172,254,0.3); color: #00f2fe; cursor: pointer; outline: none; transition: background 0.2s;" onmouseover="this.style.background='rgba(79,172,254,0.25)'" onmouseout="this.style.background='rgba(79,172,254,0.15)'">
            🔑 Login As User
          </button>
        `;
      } else {
        impersonateBtnContainer.innerHTML = "";
      }
    }

    // Fetch Vault items (To Keep)
    const inv = JSON.parse(localStorage.getItem("inventory") || "[]");
    const myItems = inv.filter((p) => p.owner === username);
    const vaultItems = myItems.filter((p) => p.purpose === "To Keep" || !p.purpose);
    const listedItems = myItems.filter((p) => p.purpose === "For Sale");

    // Populate Tab Count Badges
    document.getElementById("m-profile-tab-inv-cnt").textContent = vaultItems.length;
    document.getElementById("m-profile-tab-mkt-cnt").textContent = listedItems.length;

    // Build Vault UI List
    const invContainer = document.getElementById("m-profile-content-inv");
    if (vaultItems.length === 0) {
      invContainer.innerHTML = `<div style="padding: 15px; text-align: center; color: rgba(255,255,255,0.4); font-size: 0.8rem;">No vault items owned.</div>`;
    } else {
      let html = "";
      vaultItems.forEach((p) => {
        html += `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; margin-bottom: 6px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px;">
            <div style="color: white; font-weight: bold; font-size: 0.85rem;">${p.category} ${p.name}</div>
            <div style="color: #4facfe; font-size: 0.8rem; font-weight: 600;">Qty: ${p.quantity}</div>
          </div>
        `;
      });
      invContainer.innerHTML = html;
    }

    // Build Listed UI List
    const mktContainer = document.getElementById("m-profile-content-market");
    if (listedItems.length === 0) {
      mktContainer.innerHTML = `<div style="padding: 15px; text-align: center; color: rgba(255,255,255,0.4); font-size: 0.8rem;">No active marketplace listings.</div>`;
    } else {
      let html = "";
      listedItems.forEach((p) => {
        html += `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; margin-bottom: 6px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px;">
            <div>
              <div style="color: white; font-weight: bold; font-size: 0.85rem;">${p.category} ${p.name}</div>
              <div style="font-size: 0.72rem; color: #2ecc71; margin-top: 2px;">$${parseFloat(p.price).toFixed(2)}</div>
            </div>
            <div style="color: #ff9f43; font-size: 0.8rem; font-weight: 600;">Qty: ${p.quantity}</div>
          </div>
        `;
      });
      mktContainer.innerHTML = html;
    }

    // Build Session History Logs List
    const sessionLogs = JSON.parse(localStorage.getItem(`session_history_${username}`)) || [];
    document.getElementById("m-profile-tab-ses-cnt").textContent = sessionLogs.length;

    const sesContainer = document.getElementById("m-profile-content-sessions");
    if (sessionLogs.length === 0) {
      sesContainer.innerHTML = `<div style="padding: 15px; text-align: center; color: rgba(255,255,255,0.4); font-size: 0.8rem;">No connection history recorded.</div>`;
    } else {
      let html = "";
      sessionLogs.forEach((log) => {
        const date = new Date(log.time);
        const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
        const formattedTime = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        const isLogin = log.type === "Login";
        const accentColor = isLogin ? "#2ecc71" : "#e74c3c";
        const logIcon = isLogin ? "🟢" : "🔴";
        const label = isLogin ? "Login" : "Logout";

        html += `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; margin-bottom: 6px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04); border-left: 3px solid ${accentColor}; border-radius: 8px;">
            <div style="display: flex; align-items: center; gap: 8px; font-size: 0.8rem;">
              <span>${logIcon}</span>
              <span style="color: white; font-weight: bold;">${label}</span>
            </div>
            <div style="font-size: 0.72rem; color: rgba(255,255,255,0.5); text-align: right;">
              <div>${formattedDate}</div>
              <div style="color: ${accentColor}; font-family: monospace; font-weight: bold; margin-top: 1px;">${formattedTime}</div>
            </div>
          </div>
        `;
      });
      sesContainer.innerHTML = html;
    }

    // Default to the first tab (inv)
    window.switchProfileModalTab('inv');

    // Show modal
    modal.classList.remove("hidden");
  };

  window.closeUserProfileModal = function () {
    const modal = document.getElementById("user-profile-modal");
    if (modal) modal.classList.add("hidden");
  };

  window.switchProfileModalTab = function (tabName) {
    const tabs = ["inv", "market", "sessions"];
    tabs.forEach((t) => {
      const btn = document.getElementById(`m-profile-tab-${t}`);
      const content = document.getElementById(`m-profile-content-${t}`);
      if (t === tabName) {
        if (btn) {
          btn.style.color = "#00f2fe";
          btn.style.borderBottom = "2px solid #00f2fe";
          btn.style.fontWeight = "bold";
        }
        if (content) content.style.display = "block";
      } else {
        if (btn) {
          btn.style.color = "rgba(255,255,255,0.5)";
          btn.style.borderBottom = "none";
          btn.style.fontWeight = "normal";
        }
        if (content) content.style.display = "none";
      }
    });
  };

  function getStaticIconHtml(cat) {
    const html = getAnimatedIconHtml(cat);
    return html
      .replace(/<animateTransform[^>]*>/gi, '')
      .replace(/<\/animateTransform>/gi, '')
      .replace(/<animate[^>]*>/gi, '')
      .replace(/<\/animate>/gi, '');
  }

  // --- Dynamic Category-specific animated icons ---
  function getAnimatedIconHtml(cat) {
    if (!cat) return getPeripheralIconSvg();
    const c = cat.toLowerCase();

    if (c.includes("cpu") || c.includes("processor")) return getCpuIconSvg();
    if (c.includes("gpu") || c.includes("graphic")) return getGpuIconSvg();
    if (c.includes("ram") || c.includes("memory")) return getRamIconSvg();

    // Storage subdivisions
    if (c.includes("m.2 nvme ssd") || (c.includes("nvme") && c.includes("m.2"))) return getM2NvmeSsdIconSvg();
    if (c.includes("sata ssd")) return getSataSsdIconSvg();
    if (c.includes("hdd") || c.includes("hard drive")) return getHddIconSvg();
    if (c.includes("ssd")) return getGeneralSsdIconSvg();
    if (c.includes("storage")) return getStorageIconSvg(); // fallback general storage

    if (c.includes("motherboard")) return getMotherboardIconSvg();
    if (c.includes("psu") || c.includes("power supply")) return getPsuIconSvg();
    if (c.includes("case")) return getCaseIconSvg();

    // Cooling subdivisions
    if (c.includes("cpu cooler")) return getCpuCoolerIconSvg();
    if (c.includes("case fan") || c.includes("chassis fan") || c.includes("pc fan")) return getCaseFanIconSvg();
    if (c.includes("fan") || c.includes("cooling") || c.includes("cooler")) return getCoolingIconSvg();

    if (c.includes("monitor")) return getMonitorIconSvg();
    if (c.includes("keyboard")) return getKeyboardIconSvg();
    if (c.includes("mouse") || c.includes("mice")) return getMouseIconSvg();

    // Peripherals
    if (c.includes("headset") || c.includes("headphone")) return getHeadsetIconSvg();
    if (c.includes("speaker")) return getSpeakerIconSvg();

    // Accessories / Others
    if (c.includes("network")) return getNetworkDeviceIconSvg();
    if (c.includes("thermal paste")) return getThermalPasteIconSvg();
    if (c.includes("cable") || c.includes("adapter")) return getCableAdapterIconSvg();

    return getPeripheralIconSvg();
  }

  function getM2NvmeSsdIconSvg() {
    return `<svg width="120" height="90" viewBox="0 0 120 90" style="filter: drop-shadow(0 0 28px rgba(165, 94, 234, 0.85));">
      <defs>
        <!-- Intense Cyberpunk Violet-Cyan Aura -->
        <radialGradient id="nvmeCrimsonAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#a55eea" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#4b7bec" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Sleek Matt Black PCB Texture -->
        <linearGradient id="pcbBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1e1b29" />
          <stop offset="100%" stop-color="#0b0813" />
        </linearGradient>
        <!-- Premium Gold PCIe Pin Gradients -->
        <linearGradient id="goldPinsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="100%" stop-color="#d97706" />
        </linearGradient>
        <!-- Glowing RGB Heatsink Gradient -->
        <linearGradient id="rgbHeatsink" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#a55eea">
            <animate attributeName="stop-color" values="#a55eea;#00f2fe;#ec4899;#a55eea" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#00f2fe">
            <animate attributeName="stop-color" values="#00f2fe;#ec4899;#a55eea;#00f2fe" dur="4s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
      </defs>

      <!-- Background Ambient Workstation Glow -->
      <circle cx="60" cy="45" r="42" fill="url(#nvmeCrimsonAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- M.2 NVMe SSD Module -->
      <g transform="translate(0, 5)">
        <!-- Solid Matte-Black PCB Board -->
        <rect x="12" y="24" width="96" height="32" rx="4" fill="url(#pcbBody)" stroke="rgba(165, 94, 234, 0.25)" stroke-width="1.5" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.55));" />
        
        <!-- Individual Gold-Plated PCIe Gen 5.0 Interface Pins (M-Key Slot) -->
        <g transform="translate(12, 28)">
          <!-- Main Connector Slot Shield -->
          <rect x="0" y="0" width="3" height="24" fill="#09070f" />
          <!-- Symmetrical Pin Array -->
          <line x1="1.5" y1="2" x2="1.5" y2="4" stroke="url(#goldPinsGrad)" stroke-width="0.8" />
          <line x1="1.5" y1="6" x2="1.5" y2="8" stroke="url(#goldPinsGrad)" stroke-width="0.8" />
          <line x1="1.5" y1="10" x2="1.5" y2="12" stroke="url(#goldPinsGrad)" stroke-width="0.8" />
          <line x1="1.5" y1="14" x2="1.5" y2="16" stroke="url(#goldPinsGrad)" stroke-width="0.8" />
          <line x1="1.5" y1="18" x2="1.5" y2="20" stroke="url(#goldPinsGrad)" stroke-width="0.8" />
          <line x1="1.5" y1="22" x2="1.5" y2="24" stroke="url(#goldPinsGrad)" stroke-width="0.8" />
        </g>
        
        <!-- Mounting Notch Cutout Details at Rear -->
        <path d="M 108,36 A 4,4 0 0,0 108,44" fill="none" stroke="rgba(165,94,234,0.4)" stroke-width="1.8" />
        <circle cx="106.5" cy="40" r="1.5" fill="#09070f" stroke="rgba(165,94,234,0.5)" stroke-width="0.6" />

        <!-- High-Performance Aluminum Heatsink / Fin Cooler Cover -->
        <g>
          <!-- Heavy Armored Heatsink Shield -->
          <rect x="22" y="27" width="80" height="26" rx="2.5" fill="#181524" stroke="url(#rgbHeatsink)" stroke-width="1.5" style="filter: drop-shadow(0 0 6px rgba(165,94,234,0.3));" />
          
          <!-- Geometric Cooling Vent Ridges (Vertical fins) -->
          <line x1="30" y1="31" x2="30" y2="49" stroke="#00f2fe" stroke-width="1" opacity="0.6" />
          <line x1="36" y1="31" x2="36" y2="49" stroke="#a55eea" stroke-width="1" opacity="0.6" />
          <line x1="42" y1="31" x2="42" y2="49" stroke="#00f2fe" stroke-width="1" opacity="0.6" />
          <line x1="48" y1="31" x2="48" y2="49" stroke="#a55eea" stroke-width="1" opacity="0.6" />
          <line x1="54" y1="31" x2="54" y2="49" stroke="#00f2fe" stroke-width="1" opacity="0.6" />
          <line x1="60" y1="31" x2="60" y2="49" stroke="#a55eea" stroke-width="1" opacity="0.6" />
          <line x1="66" y1="31" x2="66" y2="49" stroke="#00f2fe" stroke-width="1" opacity="0.6" />
          
          <!-- High-Speed "NVMe M.2 Gen5" laser engraving -->
          <rect x="72" y="32" width="26" height="16" rx="1.5" fill="#09070f" stroke="rgba(0,242,254,0.3)" stroke-width="0.8" />
          <text x="85" y="39" font-family="monospace" font-size="4.2" font-weight="900" fill="#00f2fe" text-anchor="middle" letter-spacing="0.5">
            NVMe Gen5
          </text>
          <text x="85" y="45" font-family="'Courier New', monospace" font-size="3.5" font-weight="bold" fill="#fff" text-anchor="middle">
            PCIe 5.0 x4
          </text>
        </g>

        <!-- Smart microcircuit trace lanes glowing neon pink -->
        <path d="M 24,30 H 70" stroke="#ec4899" stroke-width="0.6" opacity="0.4" stroke-dasharray="2 4" />

        <!-- Dual Diagnostic Telemetry Indicator LEDs -->
        <!-- Link Status LED (Constant Cyan) -->
        <circle cx="100" cy="31" r="1" fill="#00f2fe" style="filter: drop-shadow(0 0 2px #00f2fe);" />
        <!-- Data Activity LED (Blinking Violet-Magenta) -->
        <circle cx="100" cy="49" r="1" fill="#ec4899" style="filter: drop-shadow(0 0 3px #ec4899);">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="0.15s" repeatCount="indefinite" />
        </circle>

        <!-- Dynamic bidirectionally flowing data lasers -->
        <path d="M 28,40 H 70" fill="none" stroke="#a55eea" stroke-width="1.2" stroke-linecap="round">
          <animate attributeName="stroke-dasharray" values="10,20;20,10" dur="1.2s" repeatCount="indefinite" />
        </path>
        <path d="M 28,40 H 70" fill="none" stroke="#00f2fe" stroke-width="0.8" stroke-linecap="round">
          <animate attributeName="stroke-dasharray" values="5,15;15,5" dur="0.8s" repeatCount="indefinite" />
        </path>
      </g>
    </svg>`;
  }

  function getSataSsdIconSvg() {
    return `<svg width="100" height="100" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 26px rgba(239, 68, 68, 0.8));">
      <defs>
        <!-- Hyper-Tech Crimson Aura -->
        <radialGradient id="ssdCrimsonAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#b91c1c" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Titanium Casing Gradient -->
        <linearGradient id="ssdChassis" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#374151" />
          <stop offset="50%" stop-color="#1f2937" />
          <stop offset="100%" stop-color="#111827" />
        </linearGradient>
        <!-- Glowing LED gradient -->
        <linearGradient id="ssdLedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ef4444" />
          <stop offset="50%" stop-color="#f97316" />
          <stop offset="100%" stop-color="#ef4444" />
        </linearGradient>
        <!-- Carbon fiber patterns -->
        <pattern id="ssdCarbon" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#111827" />
          <path d="M0,4 L4,0 M0,0 L4,4" stroke="#1f2937" stroke-width="0.8" opacity="0.4" />
        </pattern>
        <!-- High-speed data laser gradient -->
        <linearGradient id="dataLaser" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ef4444" stop-opacity="0" />
          <stop offset="50%" stop-color="#ef4444" stop-opacity="1" />
          <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#ssdCrimsonAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- SATA SSD Outer Casing -->
      <g>
        <!-- Brushed Titanium Solid Metal Frame -->
        <rect x="18" y="10" width="64" height="80" rx="8" fill="url(#ssdChassis)" stroke="#ef4444" stroke-width="2.2" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.6));" />
        
        <!-- Symmetrical Carbon Fiber Inset Panel -->
        <rect x="22" y="14" width="56" height="72" rx="5" fill="url(#ssdCarbon)" stroke="rgba(239, 68, 68, 0.15)" stroke-width="1.2" />

        <!-- Futuristic Circuit Tech Lines (Top and Bottom borders) -->
        <path d="M 26,20 H 74 M 26,80 H 74" stroke="rgba(239, 68, 68, 0.25)" stroke-width="0.8" stroke-dasharray="2 3" />

        <!-- Controller Microchip (Exposed central hub) -->
        <g transform="translate(50, 36)">
          <!-- Silicon Controller Body -->
          <rect x="-11" y="-11" width="22" height="22" rx="2" fill="#0f172a" stroke="#ef4444" stroke-width="1.2" style="filter: drop-shadow(0 0 5px rgba(239,68,68,0.5));" />
          <rect x="-8" y="-8" width="16" height="16" fill="none" stroke="#f97316" stroke-width="0.8" opacity="0.6" />
          
          <!-- Golden PCB trace connections radiating outward -->
          <path d="M-17,-17 L-11,-11 M17,-17 L11,-11 M-17,17 L-11,11 M17,17 L11,11" stroke="#f97316" stroke-width="1" opacity="0.8" />
          <path d="M 0,-16 V -11 M 0,16 V 11 M -16,0 H -11 M 16,0 H 11" stroke="#ef4444" stroke-width="1" opacity="0.8" />
          
          <!-- Core processor status beacon -->
          <circle cx="0" cy="0" r="2.5" fill="#f97316" style="filter: drop-shadow(0 0 3px #f97316);">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
          </circle>
        </g>

        <!-- Laser Engraved Aluminium Label Badge -->
        <g transform="translate(50, 66)">
          <rect x="-22" y="-9" width="44" height="16" rx="2.5" fill="#030712" stroke="url(#ssdLedGrad)" stroke-width="1.2" style="filter: drop-shadow(0 0 4px rgba(239,68,68,0.3));" />
          
          <!-- Hyper-speed telemetry labels -->
          <text x="0" y="-1.5" font-family="'Courier New', monospace" font-size="5.5" font-weight="900" fill="#fff" text-anchor="middle" letter-spacing="1">
            EVO 2.5"
          </text>
          <text x="0" y="4.5" font-family="monospace" font-size="4.2" font-weight="bold" fill="#ef4444" text-anchor="middle" letter-spacing="0.5">
            SATA III 6Gb/s
          </text>
        </g>

        <!-- Dual Diagnostic Telemetry LEDs (Activity lights) -->
        <!-- Power LED (Solid Cyan/Green) -->
        <circle cx="28" cy="20" r="1.5" fill="#10b981" style="filter: drop-shadow(0 0 2px #10b981);" />
        <!-- Data Link Active LED (Blinking Orange-Crimson on write) -->
        <circle cx="72" cy="20" r="1.5" fill="#ef4444" style="filter: drop-shadow(0 0 3px #ef4444);">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="0.18s" repeatCount="indefinite" />
        </circle>

        <!-- Premium Gold SATA Connection Interface Pins (Bottom cutout) -->
        <g transform="translate(32, 88)">
          <!-- SATA Interface cutout groove -->
          <rect x="-4" y="0" width="44" height="3" fill="#030712" />
          <!-- Individual gold landing pad lines -->
          <line x1="0" y1="0" x2="0" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="4" y1="0" x2="4" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="8" y1="0" x2="8" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="12" y1="0" x2="12" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          
          <line x1="20" y1="0" x2="20" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="24" y1="0" x2="24" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="28" y1="0" x2="28" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="32" y1="0" x2="32" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
          <line x1="36" y1="0" x2="36" y2="2.5" stroke="#f59e0b" stroke-width="1.2" />
        </g>

        <!-- Radiating Data Signal Wave waves emitting outwards -->
        <path d="M 28,52 Q 50,45 72,52" fill="none" stroke="url(#dataLaser)" stroke-width="1.5">
          <animate attributeName="stroke-dashoffset" values="50;0" dur="1s" repeatCount="indefinite" stroke-dasharray="20 30" />
        </path>
      </g>
    </svg>`;
  }

  function getHddIconSvg() {
    return `<svg width="100" height="100" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 28px rgba(245, 158, 11, 0.85));">
      <defs>
        <!-- High-Intensity Bronze Workstation Aura -->
        <radialGradient id="hddBronzeAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#d97706" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Heavy Cast Aluminum Chassis Gradient -->
        <linearGradient id="hddChassis" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#374151" />
          <stop offset="50%" stop-color="#1f2937" />
          <stop offset="100%" stop-color="#111827" />
        </linearGradient>
        <!-- High-Speed Platter Metallic Gradients -->
        <radialGradient id="platterGrad" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.15" />
          <stop offset="45%" stop-color="#d97706" stop-opacity="0.8" />
          <stop offset="90%" stop-color="#fbbf24" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#78350f" stop-opacity="1" />
        </radialGradient>
        <!-- Sleek carbon textures -->
        <pattern id="hddCarbon" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#0f172a" />
          <path d="M0,4 L4,0" stroke="#1e293b" stroke-width="0.6" opacity="0.3" />
        </pattern>
      </defs>

      <!-- Background Ambient Workstation Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#hddBronzeAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2.5s" repeatCount="indefinite" />
      </circle>

      <!-- Heavy Industrial Hard Drive Enclosure -->
      <g>
        <!-- Cast Metal Plate Chassis Outer Shield -->
        <rect x="18" y="10" width="64" height="80" rx="8" fill="url(#hddChassis)" stroke="#f59e0b" stroke-width="2.2" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.65));" />
        
        <!-- Internal Platter Cavity Substrate -->
        <rect x="22" y="14" width="56" height="72" rx="4" fill="url(#hddCarbon)" stroke="rgba(245, 158, 11, 0.15)" stroke-width="1.2" />

        <!-- Symmetrical Screws on Outer Plate Corners -->
        <circle cx="23" cy="15" r="1.8" fill="#6b7280" stroke="#9ca3af" stroke-width="0.5" />
        <circle cx="77" cy="15" r="1.8" fill="#6b7280" stroke="#9ca3af" stroke-width="0.5" />
        <circle cx="23" cy="85" r="1.8" fill="#6b7280" stroke="#9ca3af" stroke-width="0.5" />
        <circle cx="77" cy="85" r="1.8" fill="#6b7280" stroke="#9ca3af" stroke-width="0.5" />

        <!-- Voice Coil Magnet (VCM) Rear Assembly block -->
        <path d="M 22,18 C 22,28 32,30 32,22 C 32,16 26,14 22,18 Z" fill="#18181b" stroke="#f59e0b" stroke-width="1" />
        <path d="M 24,19 C 24,25 30,26 30,22 C 30,17 27,15 24,19 Z" fill="#27272a" stroke="rgba(245,158,11,0.5)" stroke-width="0.6" />

        <!-- Dual Stacked High-Velocity Platters (Opposing rotation) -->
        <!-- Lower Platter (Layered Background Disk) -->
        <circle cx="48" cy="57" r="27" fill="url(#platterGrad)" stroke="#b45309" stroke-width="1" opacity="0.5" />
        <circle cx="48" cy="57" r="18" fill="none" stroke="#fbbf24" stroke-width="0.8" stroke-dasharray="10 30" opacity="0.3">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="2s" repeatCount="indefinite" transform-origin="48 57" />
        </circle>

        <!-- Upper Platter (Active foreground disc) -->
        <circle cx="50" cy="55" r="28" fill="url(#platterGrad)" stroke="#f59e0b" stroke-width="1.8" style="filter: drop-shadow(0 2px 6px rgba(0,0,0,0.5));" />
        <circle cx="50" cy="55" r="9" fill="#18181b" stroke="#fff" stroke-width="1.5" />
        
        <!-- High-frequency spindle HUD ring -->
        <circle cx="50" cy="55" r="22" fill="none" stroke="#f59e0b" stroke-width="0.8" stroke-dasharray="40 20" opacity="0.75">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" repeatCount="indefinite" transform-origin="50 55" />
        </circle>
        
        <!-- Precision Laser Tracks seeking sectors -->
        <circle cx="50" cy="55" r="15" fill="none" stroke="#fbbf24" stroke-width="0.5" stroke-dasharray="8 12" opacity="0.6">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="0.8s" repeatCount="indefinite" transform-origin="50 55" />
        </circle>

        <!-- Actuator Seeking Mechanical Arm Assembly -->
        <g transform-origin="28 25">
          <!-- Structural Arm Beam with cutouts -->
          <path d="M 28,25 L 48,48" fill="none" stroke="#e4e4e7" stroke-width="2.8" stroke-linecap="round" />
          <path d="M 28,25 L 48,48" fill="none" stroke="#f59e0b" stroke-width="1.2" stroke-linecap="round" />
          
          <!-- Suspension Tip and read/write slider slider head -->
          <line x1="48" y1="48" x2="45" y2="49" stroke="#fff" stroke-width="1.2" />
          
          <!-- Pulsing Laser Write Spot on platter contact -->
          <circle cx="48" cy="48" r="1.8" fill="#fbbf24" style="filter: drop-shadow(0 0 3px #fbbf24);">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="0.2s" repeatCount="indefinite" />
          </circle>
          
          <!-- Seek vibration animation sweeps -->
          <animateTransform attributeName="transform" type="rotate" values="-8;10;1;-4;6;-8" dur="2s" repeatCount="indefinite" />
        </g>
        
        <!-- Actuator Center Pivot bearing hub -->
        <circle cx="28" cy="25" r="5" fill="#1f2937" stroke="#f59e0b" stroke-width="2.2" />
        <circle cx="28" cy="25" r="1.5" fill="#fff" />

        <!-- Mechanical branding label badges -->
        <g transform="translate(50, 75)">
          <rect x="-18" y="-6" width="36" height="11" rx="2" fill="#09070f" stroke="rgba(245,158,11,0.4)" stroke-width="0.8" />
          <text x="0" y="2" font-family="monospace" font-size="4.2" font-weight="900" fill="#f59e0b" text-anchor="middle" letter-spacing="0.5">
            7200 RPM
          </text>
        </g>

        <!-- Staggered diagnostic LED telemetry panels -->
        <!-- Power Link active LED (Green) -->
        <circle cx="73" cy="18" r="1.5" fill="#10b981" style="filter: drop-shadow(0 0 2px #10b981);" />
        <!-- Drive writing active LED (Blinking Amber) -->
        <circle cx="73" cy="23" r="1.5" fill="#f59e0b" style="filter: drop-shadow(0 0 3px #f59e0b);">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="0.22s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>`;
  }

  function getGeneralSsdIconSvg() {
    return `<svg width="100" height="100" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 20px rgba(255, 107, 129, 0.75));">
      <defs>
        <radialGradient id="generalSsdAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff6b81" stop-opacity="0.3" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Background Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#generalSsdAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- SSD Solid Enclosure -->
      <g>
        <rect x="18" y="15" width="64" height="70" rx="8" fill="#0f172a" stroke="#ff6b81" stroke-width="2.5" />
        <rect x="28" y="25" width="44" height="50" rx="4" fill="none" stroke="rgba(255, 107, 129, 0.2)" stroke-width="1.5" stroke-dasharray="6 4" />
        
        <!-- Glowing NAND core visualizer -->
        <rect x="36" y="36" width="28" height="28" rx="3" fill="#ff6b81" stroke="#ff6b81" stroke-width="1" opacity="0.2">
          <animate attributeName="opacity" values="0.15;0.65;0.15" dur="1.8s" repeatCount="indefinite" />
        </rect>
        
        <!-- Stylized "SSD" Text Badge -->
        <text x="50" y="53" font-family="'Outfit', sans-serif" font-size="7.5" font-weight="900" fill="#ff6b81" text-anchor="middle" letter-spacing="1.2">SSD</text>
        
        <!-- Running bottom speed data streams -->
        <line x1="30" y1="72" x2="70" y2="72" stroke="#ff6b81" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="5 15">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="0.9s" repeatCount="indefinite" />
        </line>
      </g>
    </svg>`;
  }

  function getCpuCoolerIconSvg() {
    return `<svg width="120" height="120" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(37, 99, 235, 0.8));">
      <defs>
        <!-- Background Ambient Glow -->
        <radialGradient id="coolerAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#9333ea" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Aluminum Fin Stack Gradient -->
        <linearGradient id="finGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1e293b" />
          <stop offset="25%" stop-color="#475569" />
          <stop offset="50%" stop-color="#64748b" />
          <stop offset="75%" stop-color="#475569" />
          <stop offset="100%" stop-color="#1e293b" />
        </linearGradient>
        <!-- ARGB Cyber Rainbow Glow -->
        <linearGradient id="rgbFanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#3b82f6" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#ec4899" />
        </linearGradient>
        <!-- Copper Heatpipes Gradient -->
        <linearGradient id="copperGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b45309" />
          <stop offset="50%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#b45309" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#coolerAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Rising Heat-Dissipation Airflow Waves -->
      <g stroke="#3b82f6" fill="none" stroke-width="1.2" stroke-linecap="round" opacity="0.6">
        <path d="M 30,16 Q 35,6 40,16 T 50,16" stroke-width="0.8">
          <animate attributeName="d" values="M 30,16 Q 35,6 40,16 T 50,16; M 30,16 Q 35,16 40,16 T 50,16; M 30,16 Q 35,6 40,16 T 50,16" dur="2.5s" repeatCount="indefinite" />
        </path>
        <path d="M 60,16 Q 65,6 70,16 T 80,16" stroke-width="0.8">
          <animate attributeName="d" values="M 60,16 Q 65,16 70,16 T 80,16; M 60,16 Q 65,6 70,16 T 80,16; M 60,16 Q 65,16 70,16 T 80,16" dur="2.5s" begin="0.5s" repeatCount="indefinite" />
        </path>
      </g>

      <!-- High-End Dual-Tower CPU Cooler -->
      <g>
        <!-- Heavy Copper Base Block -->
        <rect x="36" y="82" width="28" height="6" rx="2" fill="url(#copperGrad)" stroke="#78350f" stroke-width="0.8" />

        <!-- Sinuous Heatpipes rising from Base and passing through Heatsink -->
        <path d="M 40,82 L 40,78 M 46,82 L 46,78 M 54,82 L 54,78 M 60,82 L 60,78" stroke="url(#copperGrad)" stroke-width="2.5" stroke-linecap="round" />

        <!-- Double-Tower Aluminium Heat Dissipation Fin Stacks -->
        <!-- Left Tower Fins -->
        <g>
          <rect x="20" y="20" width="26" height="58" rx="2" fill="url(#finGrad)" stroke="#334155" stroke-width="0.8" />
          <!-- Horizontal Fin Lines details -->
          <line x1="22" y1="26" x2="44" y2="26" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="32" x2="44" y2="32" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="38" x2="44" y2="38" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="44" x2="44" y2="44" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="50" x2="44" y2="50" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="56" x2="44" y2="56" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="62" x2="44" y2="62" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="68" x2="44" y2="68" stroke="#0f172a" stroke-width="0.6" />
          <line x1="22" y1="74" x2="44" y2="74" stroke="#0f172a" stroke-width="0.6" />
        </g>

        <!-- Right Tower Fins -->
        <g>
          <rect x="54" y="20" width="26" height="58" rx="2" fill="url(#finGrad)" stroke="#334155" stroke-width="0.8" />
          <!-- Horizontal Fin Lines details -->
          <line x1="56" y1="26" x2="78" y2="26" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="32" x2="78" y2="32" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="38" x2="78" y2="38" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="44" x2="78" y2="44" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="50" x2="78" y2="50" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="56" x2="78" y2="56" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="62" x2="78" y2="62" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="68" x2="78" y2="68" stroke="#0f172a" stroke-width="0.6" />
          <line x1="56" y1="74" x2="78" y2="74" stroke="#0f172a" stroke-width="0.6" />
        </g>

        <!-- Copper Heatpipe Top Nipple Tips extending out of the top plates -->
        <circle cx="26" cy="18" r="1.8" fill="url(#copperGrad)" stroke="#78350f" stroke-width="0.5" />
        <circle cx="38" cy="18" r="1.8" fill="url(#copperGrad)" stroke="#78350f" stroke-width="0.5" />
        <circle cx="62" cy="18" r="1.8" fill="url(#copperGrad)" stroke="#78350f" stroke-width="0.5" />
        <circle cx="74" cy="18" r="1.8" fill="url(#copperGrad)" stroke="#78350f" stroke-width="0.5" />

        <!-- Middle Mounted Addressable ARGB Fan (Pulsing ARGB glowing frames) -->
        <rect x="42" y="22" width="16" height="54" rx="3" fill="#0f172a" stroke="url(#rgbFanGrad)" stroke-width="1.8" style="filter: drop-shadow(0 0 6px rgba(139, 92, 246, 0.6));" />
        
        <!-- Active Spinning ARGB Front Fan Assembly -->
        <g transform="translate(50, 49) scale(0.68)">
          <!-- Fan Housing Outer Circle Glow -->
          <circle cx="0" cy="0" r="32" fill="none" stroke="url(#rgbFanGrad)" stroke-width="2.5" style="filter: drop-shadow(0 0 8px #3b82f6);">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite" />
          </circle>
          
          <!-- Inner Core Center cap -->
          <circle cx="0" cy="0" r="8" fill="#1e293b" stroke="#3b82f6" stroke-width="1" />
          
          <!-- Rotating Fan Blades Group -->
          <g>
            <path d="M 0 0 L -8 -26 A 10 10 0 0 1 8 -26 Z" fill="url(#rgbFanGrad)" opacity="0.85" />
            <path d="M 0 0 L 8 26 A 10 10 0 0 1 -8 26 Z" fill="url(#rgbFanGrad)" opacity="0.85" />
            <path d="M 0 0 L -26 8 A 10 10 0 0 1 -26 -8 Z" fill="url(#rgbFanGrad)" opacity="0.85" />
            <path d="M 0 0 L 26 -8 A 10 10 0 0 1 26 8 Z" fill="url(#rgbFanGrad)" opacity="0.85" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.5s" repeatCount="indefinite" />
          </g>
        </g>
      </g>
    </svg>`;
  }

  function getSpeakerIconSvg() {
    return `<svg width="115" height="110" viewBox="0 0 110 100" style="filter: drop-shadow(0 0 25px rgba(163, 230, 53, 0.8));">
      <defs>
        <!-- Background glow aura -->
        <radialGradient id="spkGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#a3e635" stop-opacity="0.35" />
          <stop offset="70%" stop-color="#10b981" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Cabinet casing texture gradient -->
        <linearGradient id="cabGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="50%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <!-- Neon green accent flow -->
        <linearGradient id="neonGreen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#a3e635" />
          <stop offset="100%" stop-color="#10b981" />
        </linearGradient>
        <!-- Silk dome tweeter metal gradient -->
        <radialGradient id="tweeterGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="40%" stop-color="#a3e635" />
          <stop offset="100%" stop-color="#1e293b" />
        </radialGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="55" cy="50" r="45" fill="url(#spkGlow)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Blasting Curved Sound Waves (Left) -->
      <g stroke="#a3e635" fill="none" stroke-width="1.5" stroke-linecap="round" opacity="0">
        <path d="M 15 35 Q 5 50 15 65" />
        <path d="M 8 25 Q -5 50 8 75" stroke-width="1" opacity="0.6" />
        <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="0s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0,0; -6,0; 0,0" dur="1.2s" begin="0s" repeatCount="indefinite" />
      </g>

      <!-- Blasting Curved Sound Waves (Right) -->
      <g stroke="#a3e635" fill="none" stroke-width="1.5" stroke-linecap="round" opacity="0">
        <path d="M 95 35 Q 105 50 95 65" />
        <path d="M 102 25 Q 115 50 102 75" stroke-width="1" opacity="0.6" />
        <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin="0.2s" repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0,0; 6,0; 0,0" dur="1.2s" begin="0.2s" repeatCount="indefinite" />
      </g>

      <!-- Dual Bookshelf Gaming Speakers (Left & Right Stereos) -->
      <!-- Left Speaker Cabinet (Slightly angled/backwards) -->
      <g transform="translate(18, 12) scale(0.9)">
        <!-- Cabinet Base Frame -->
        <rect x="0" y="0" width="36" height="76" rx="6" fill="url(#cabGrad)" stroke="#a3e635" stroke-width="1.5" />
        <!-- Tweeter Ring -->
        <circle cx="18" cy="22" r="8" fill="#0f172a" stroke="rgba(163, 230, 53, 0.4)" stroke-width="1" />
        <circle cx="18" cy="22" r="3.5" fill="url(#tweeterGrad)" />
        <!-- Woofer Active Beat Cone -->
        <g transform-origin="18 52">
          <circle cx="18" cy="52" r="14" fill="#0f172a" stroke="url(#neonGreen)" stroke-width="1.5" />
          <circle cx="18" cy="52" r="10" fill="none" stroke="#a3e635" stroke-width="0.8" stroke-dasharray="4 2" opacity="0.8" />
          <circle cx="18" cy="52" r="4.5" fill="#a3e635" />
          <animateTransform attributeName="transform" type="scale" values="0.96;1.05;0.96" dur="0.6s" begin="0.1s" repeatCount="indefinite" />
        </g>
        <!-- Bass port grill -->
        <rect x="13" y="68" width="10" height="3" rx="1.5" fill="#020617" stroke="#a3e635" stroke-width="0.5" />
      </g>

      <!-- Right Speaker Cabinet (Main Foreground unit) -->
      <g transform="translate(56, 8)">
        <!-- Cabinet Base Frame with drop shadow -->
        <rect x="0" y="0" width="38" height="80" rx="6" fill="url(#cabGrad)" stroke="#a3e635" stroke-width="2" style="filter: drop-shadow(0 0 10px rgba(163, 230, 53, 0.4));" />
        <!-- Glowing vertical neon bezel stripe on both sides -->
        <line x1="3" y1="8" x2="3" y2="72" stroke="url(#neonGreen)" stroke-width="0.8" opacity="0.7" />
        <line x1="35" y1="8" x2="35" y2="72" stroke="url(#neonGreen)" stroke-width="0.8" opacity="0.7" />

        <!-- Silk Dome Tweeter -->
        <circle cx="19" cy="24" r="9" fill="#0f172a" stroke="url(#neonGreen)" stroke-width="1" />
        <circle cx="19" cy="24" r="4" fill="url(#tweeterGrad)" style="filter: drop-shadow(0 0 4px #a3e635);" />

        <!-- Active dynamic woofer thumping to sound beats -->
        <g transform-origin="19 55">
          <circle cx="19" cy="55" r="15" fill="#0f172a" stroke="url(#neonGreen)" stroke-width="1.8" />
          <circle cx="19" cy="55" r="11" fill="none" stroke="#a3e635" stroke-width="1" stroke-dasharray="5 3" opacity="0.9" />
          <circle cx="19" cy="55" r="5" fill="#fff" style="filter: drop-shadow(0 0 5px #a3e635);" />
          <animateTransform attributeName="transform" type="scale" values="0.95;1.06;0.95" dur="0.6s" repeatCount="indefinite" />
        </g>
        <!-- Glowing LED status dot -->
        <circle cx="19" cy="8" r="1" fill="#00f2fe">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" repeatCount="indefinite" />
        </circle>
        <!-- Bass port tube -->
        <circle cx="19" cy="72" r="3" fill="#020617" stroke="#a3e635" stroke-width="0.8" />
      </g>
    </svg>`;
  }

  function getHeadsetIconSvg() {
    return `<svg width="110" height="110" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(244, 63, 94, 0.85));">
      <defs>
        <!-- Ambient Underglow -->
        <radialGradient id="headsetAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#a855f7" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Anodized Metal and Carbon Gradients -->
        <linearGradient id="bandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1e293b" />
          <stop offset="30%" stop-color="#475569" />
          <stop offset="50%" stop-color="#64748b" />
          <stop offset="70%" stop-color="#475569" />
          <stop offset="100%" stop-color="#1e293b" />
        </linearGradient>
        <linearGradient id="cyberRGB" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f43f5e" />
          <stop offset="50%" stop-color="#a855f7" />
          <stop offset="100%" stop-color="#00f2fe" />
        </linearGradient>
        <radialGradient id="earcupGrad" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="70%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </radialGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#headsetAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Pulsing Digital Audio Waves radiating outwards from earpads -->
      <circle cx="16" cy="55" r="8" fill="none" stroke="#f43f5e" stroke-width="1" opacity="0">
        <animate attributeName="r" values="8;26" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="84" cy="55" r="8" fill="none" stroke="#00f2fe" stroke-width="1" opacity="0">
        <animate attributeName="r" values="8;26" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Rotating Futuristic Tech HUD circles behind the Headset -->
      <circle cx="50" cy="50" r="40" fill="none" stroke="#a855f7" stroke-width="0.6" stroke-dasharray="2 12" opacity="0.4">
        <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="15s" repeatCount="indefinite" />
      </circle>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#00f2fe" stroke-width="0.6" stroke-dasharray="10 6 2 4" opacity="0.3">
        <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="10s" repeatCount="indefinite" />
      </circle>

      <!-- Headset Core Group with micro-vibration animations for music beat -->
      <g>
        <!-- High-fidelity Double-Arch Steel Suspension Headband -->
        <path d="M 22 55 A 30 30 0 0 1 78 55" fill="none" stroke="url(#bandGrad)" stroke-width="4.5" stroke-linecap="round" />
        <path d="M 24 53 A 28 28 0 0 1 76 53" fill="none" stroke="url(#cyberRGB)" stroke-width="1.2" opacity="0.8" />
        
        <!-- Premium Stitched Leather Pad Cushion below headband -->
        <path d="M 27 54 A 25 25 0 0 1 73 54" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round" />
        
        <!-- Telescoping Steel Adjusters with graduation lines -->
        <g>
          <!-- Left Adjuster -->
          <line x1="20" y1="52" x2="20" y2="60" stroke="#94a3b8" stroke-width="2.5" />
          <line x1="18" y1="56" x2="22" y2="56" stroke="url(#cyberRGB)" stroke-width="0.8" />
          <line x1="18" y1="58" x2="22" y2="58" stroke="url(#cyberRGB)" stroke-width="0.8" />
          <!-- Right Adjuster -->
          <line x1="80" y1="52" x2="80" y2="60" stroke="#94a3b8" stroke-width="2.5" />
          <line x1="78" y1="56" x2="82" y2="56" stroke="url(#cyberRGB)" stroke-width="0.8" />
          <line x1="78" y1="58" x2="82" y2="58" stroke="url(#cyberRGB)" stroke-width="0.8" />
        </g>

        <!-- Left Ear Cup Module -->
        <g transform="translate(11, 44)">
          <!-- Outer Octagonal Earcup Housing -->
          <polygon points="0,8 4,0 12,0 16,8 16,22 12,30 4,30 0,22" fill="url(#earcupGrad)" stroke="url(#cyberRGB)" stroke-width="1.5" style="filter: drop-shadow(0 0 8px rgba(244, 63, 94, 0.4));" />
          <!-- Deep Leather Cushion Earpad -->
          <rect x="-3" y="2" width="6" height="26" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="1" />
          <!-- Neon Glowing Halo Infinity Ring on Outer Plate -->
          <circle cx="8" cy="15" r="5" fill="none" stroke="#f43f5e" stroke-width="1.2" style="filter: drop-shadow(0 0 5px #f43f5e);">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <!-- Center metal accent mesh -->
          <circle cx="8" cy="15" r="2.5" fill="#334155" />
        </g>

        <!-- Right Ear Cup Module -->
        <g transform="translate(73, 44)">
          <!-- Outer Octagonal Earcup Housing -->
          <polygon points="0,8 4,0 12,0 16,8 16,22 12,30 4,30 0,22" fill="url(#earcupGrad)" stroke="url(#cyberRGB)" stroke-width="1.5" style="filter: drop-shadow(0 0 8px rgba(0, 242, 254, 0.4));" />
          <!-- Deep Leather Cushion Earpad -->
          <rect x="13" y="2" width="6" height="26" rx="3" fill="#1e293b" stroke="#0f172a" stroke-width="1" />
          <!-- Neon Glowing Halo Infinity Ring on Outer Plate -->
          <circle cx="8" cy="15" r="5" fill="none" stroke="#00f2fe" stroke-width="1.2" style="filter: drop-shadow(0 0 5px #00f2fe);">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <!-- Center metal accent mesh -->
          <circle cx="8" cy="15" r="2.5" fill="#334155" />
        </g>

        <!-- High-fidelity Microphone Arm & Capsule -->
        <g>
          <!-- Flexible Boom Arm Conduit -->
          <path d="M 22 66 Q 23 83 40 83" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round" />
          <path d="M 22 66 Q 23 83 40 83" fill="none" stroke="#00f2fe" stroke-width="1.2" stroke-dasharray="2 8" stroke-linecap="round">
            <animate attributeName="stroke-dashoffset" values="20;0" dur="1.2s" repeatCount="indefinite" />
          </path>
          <!-- Joint Cap Rivet -->
          <circle cx="21" cy="65" r="2.5" fill="#475569" stroke="#94a3b8" stroke-width="0.8" />
          <!-- Gaming Microphone Capsule Head with Windscreen -->
          <rect x="38" y="79" width="10" height="8" rx="2" fill="#0f172a" stroke="url(#cyberRGB)" stroke-width="1.2" />
          <rect x="40" y="81" width="6" height="4" rx="1" fill="#1e293b" />
          <!-- Pulsing Audio Input Status LED -->
          <circle cx="45" cy="83" r="1.2" fill="#00f2fe" style="filter: drop-shadow(0 0 4px #00f2fe);">
            <animate attributeName="opacity" values="0.2;1;0.2" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </g>

        <!-- Active Audio Equalizer Visualizer Bars Underneath the Headset -->
        <g fill="url(#cyberRGB)" opacity="0.85">
          <rect x="32" y="93" width="2" height="4" rx="1">
            <animate attributeName="height" values="4;10;4" dur="0.8s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;87;93" dur="0.8s" repeatCount="indefinite" />
          </rect>
          <rect x="37" y="93" width="2" height="6" rx="1">
            <animate attributeName="height" values="6;16;6" dur="0.6s" begin="0.2s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;83;93" dur="0.6s" begin="0.2s" repeatCount="indefinite" />
          </rect>
          <rect x="42" y="93" width="2" height="9" rx="1">
            <animate attributeName="height" values="9;22;9" dur="0.7s" begin="0.1s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;80;93" dur="0.7s" begin="0.1s" repeatCount="indefinite" />
          </rect>
          <rect x="47" y="93" width="2" height="11" rx="1">
            <animate attributeName="height" values="11;26;11" dur="0.5s" begin="0.3s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;78;93" dur="0.5s" begin="0.3s" repeatCount="indefinite" />
          </rect>
          <rect x="52" y="93" width="2" height="9" rx="1">
            <animate attributeName="height" values="9;22;9" dur="0.7s" begin="0.4s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;80;93" dur="0.7s" begin="0.4s" repeatCount="indefinite" />
          </rect>
          <rect x="57" y="93" width="2" height="6" rx="1">
            <animate attributeName="height" values="6;16;6" dur="0.6s" begin="0.1s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;83;93" dur="0.6s" begin="0.1s" repeatCount="indefinite" />
          </rect>
          <rect x="62" y="93" width="2" height="4" rx="1">
            <animate attributeName="height" values="4;10;4" dur="0.8s" begin="0.5s" repeatCount="indefinite" />
            <animate attributeName="y" values="93;87;93" dur="0.8s" begin="0.5s" repeatCount="indefinite" />
          </rect>
        </g>
        
        <!-- Micro-vibration heartbeat beat transform for active bass response -->
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-1.5; 0,0; 0,0.8; 0,0" dur="0.8s" repeatCount="indefinite" />
      </g>
    </svg>`;
  }

  function getNetworkDeviceIconSvg() {
    return `<svg width="125" height="115" viewBox="0 0 110 100" style="filter: drop-shadow(0 0 25px rgba(6, 182, 212, 0.85));">
      <defs>
        <!-- Cool Cyan & Blue Aura -->
        <radialGradient id="netAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#06b6d4" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#3b82f6" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Stealth Anodized Casing -->
        <linearGradient id="stealthBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569" />
          <stop offset="50%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#090d16" />
        </linearGradient>
        <!-- Neon Fiber-optic Blue -->
        <linearGradient id="neonCyan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00f2fe" />
          <stop offset="100%" stop-color="#4facfe" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="55" cy="50" r="45" fill="url(#netAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Dynamic Expanding Wireless WiFi 7 Signal Wave Ripples (Tri-Band Staggered) -->
      <g stroke="#00f2fe" fill="none" stroke-linecap="round" opacity="0.8">
        <!-- 2.4GHz Wave -->
        <path d="M 44,18 A 12,12 0 0,1 66,18" stroke-width="1.5" style="filter: drop-shadow(0 0 4px #00f2fe);">
          <animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="0s" repeatCount="indefinite" />
          <animate attributeName="d" values="M 46,18 A 10,10 0 0,1 64,18; M 40,14 A 16,16 0 0,1 70,14; M 46,18 A 10,10 0 0,1 64,18" dur="1.8s" repeatCount="indefinite" />
        </path>
        <!-- 5GHz Wave -->
        <path d="M 37,12 A 20,20 0 0,1 73,12" stroke-width="1.8" style="filter: drop-shadow(0 0 5px #00f2fe);">
          <animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="0.4s" repeatCount="indefinite" />
          <animate attributeName="d" values="M 39,12 A 18,18 0 0,1 71,12; M 31,6 A 26,26 0 0,1 79,6; M 39,12 A 18,18 0 0,1 71,12" dur="1.8s" begin="0.4s" repeatCount="indefinite" />
        </path>
        <!-- 6GHz Wave -->
        <path d="M 30,6 A 28,28 0 0,1 80,6" stroke-width="2" style="filter: drop-shadow(0 0 6px #4facfe);" opacity="0.6">
          <animate attributeName="opacity" values="0;0.7;0" dur="1.8s" begin="0.8s" repeatCount="indefinite" />
        </path>
      </g>

      <!-- Premium Geometric Router Hardware Base & Antennas -->
      <g>
        <!-- Tri-Band High-Gain Tactical Antennas (Angled Cybernetic Masts) -->
        <!-- Center Primary Antenna -->
        <line x1="55" y1="58" x2="55" y2="22" stroke="url(#stealthBody)" stroke-width="4.5" stroke-linecap="round" />
        <line x1="55" y1="56" x2="55" y2="24" stroke="#00f2fe" stroke-width="1.5" stroke-linecap="round" opacity="0.9">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.5s" repeatCount="indefinite" />
        </line>
        
        <!-- Left Wing Primary Antenna (Angled outward) -->
        <line x1="28" y1="62" x2="16" y2="28" stroke="url(#stealthBody)" stroke-width="4" stroke-linecap="round" />
        <line x1="28" y1="60" x2="17" y2="30" stroke="#00f2fe" stroke-width="1.2" stroke-linecap="round" opacity="0.75" />

        <!-- Left Secondary Antenna (Sharply angled) -->
        <line x1="18" y1="68" x2="4" y2="44" stroke="url(#stealthBody)" stroke-width="3.5" stroke-linecap="round" />
        <line x1="18" y1="66" x2="5" y2="46" stroke="#4facfe" stroke-width="1" stroke-linecap="round" opacity="0.6" />

        <!-- Right Wing Primary Antenna (Angled outward) -->
        <line x1="82" y1="62" x2="94" y2="28" stroke="url(#stealthBody)" stroke-width="4" stroke-linecap="round" />
        <line x1="82" y1="60" x2="93" y2="30" stroke="#00f2fe" stroke-width="1.2" stroke-linecap="round" opacity="0.75" />

        <!-- Right Secondary Antenna (Sharply angled) -->
        <line x1="92" y1="68" x2="106" y2="44" stroke="url(#stealthBody)" stroke-width="3.5" stroke-linecap="round" />
        <line x1="92" y1="66" x2="105" y2="46" stroke="#4facfe" stroke-width="1" stroke-linecap="round" opacity="0.6" />

        <!-- Router Body: Multi-faceted Stealth Geometric Chassis -->
        <!-- Front Underlayer Shadow -->
        <polygon points="16,84 94,84 86,58 24,58" fill="#020617" />
        <!-- Main Chassis Shield -->
        <polygon points="18,80 92,80 84,58 26,58" fill="url(#stealthBody)" stroke="#1e293b" stroke-width="1.8" />
        
        <!-- High-Tech Central glowing Chevron Accent Line -->
        <polygon points="50,58 60,58 55,68" fill="url(#neonCyan)" style="filter: drop-shadow(0 0 5px #00f2fe);" />
        
        <!-- micro ventilation grids detailing on side panels -->
        <line x1="28" y1="64" x2="38" y2="64" stroke="#1e293b" stroke-width="1.2" />
        <line x1="29" y1="68" x2="36" y2="68" stroke="#1e293b" stroke-width="1.2" />
        <line x1="72" y1="64" x2="82" y2="64" stroke="#1e293b" stroke-width="1.2" />
        <line x1="74" y1="68" x2="81" y2="68" stroke="#1e293b" stroke-width="1.2" />

        <!-- Front Active Status LED Dashboard Indicator Bar -->
        <g transform="translate(33, 74)">
          <!-- Indicator 1 (Active Internet - Green) -->
          <circle cx="6" cy="0" r="1.5" fill="#10b981" style="filter: drop-shadow(0 0 3px #10b981);">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="0.9s" repeatCount="indefinite" />
          </circle>
          <!-- Indicator 2 (2.4G Channel - Blue) -->
          <circle cx="16" cy="0" r="1.5" fill="#00f2fe">
            <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.2s" repeatCount="indefinite" />
          </circle>
          <!-- Indicator 3 (5G Channel - Blue) -->
          <circle cx="26" cy="0" r="1.5" fill="#00f2fe">
            <animate attributeName="opacity" values="0.2;0.8;0.2" dur="1.2s" repeatCount="indefinite" />
          </circle>
          <!-- Indicator 4 (6G Channel - Purple) -->
          <circle cx="36" cy="0" r="1.5" fill="#a855f7">
            <animate attributeName="opacity" values="0.1;0.9;0.1" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <!-- Indicator 5 (WPS Activity - Orange) -->
          <circle cx="46" cy="0" r="1.2" fill="#f59e0b">
            <animate attributeName="opacity" values="0.2;1;0.2" dur="0.6s" repeatCount="indefinite" />
          </circle>
        </g>
      </g>
    </svg>`;
  }

  function getThermalPasteIconSvg() {
    return `<svg width="115" height="115" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(34, 211, 238, 0.85));">
      <defs>
        <!-- Cool Ice Cyan Glow -->
        <radialGradient id="pasteAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#06b6d4" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Metallic Chrome Plunger Plunger -->
        <linearGradient id="chromeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#cbd5e1" />
          <stop offset="40%" stop-color="#f8fafc" />
          <stop offset="70%" stop-color="#64748b" />
          <stop offset="100%" stop-color="#1e293b" />
        </linearGradient>
        <!-- Shiny Silver Liquid Compound -->
        <linearGradient id="pasteComp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#67e8f9" />
          <stop offset="50%" stop-color="#e0f7fa" />
          <stop offset="100%" stop-color="#0891b2" />
        </linearGradient>
        <!-- CPU IHS Copper/Gold accents -->
        <linearGradient id="goldAcc" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#b45309" />
        </linearGradient>
      </defs>

      <!-- Ambient Glow Background -->
      <circle cx="50" cy="50" r="45" fill="url(#pasteAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Isometric CPU IHS Socket in the background -->
      <g transform="translate(18, 55)">
        <!-- CPU Outer Mounting Bracket -->
        <rect x="0" y="10" width="64" height="20" rx="3" fill="#1e293b" stroke="#334155" stroke-width="1.5" />
        <!-- CPU Copper/Gold Triangle Indicator -->
        <polygon points="4,12 8,12 6,15" fill="url(#goldAcc)" />
        
        <!-- CPU Integrated Heat Spreader (IHS) Silver Cover Plate -->
        <rect x="12" y="5" width="40" height="15" rx="2" fill="url(#chromeGrad)" stroke="#64748b" stroke-width="1" />
        <line x1="18" y1="12" x2="46" y2="12" stroke="rgba(34, 211, 238, 0.4)" stroke-width="0.8" stroke-dasharray="2 4" />
        
        <!-- Droplet of glowing high-performance liquid metal compound already applied -->
        <circle cx="32" cy="5" r="4" fill="url(#pasteComp)" stroke="#22d3ee" stroke-width="0.8" style="filter: drop-shadow(0 0 5px #22d3ee);">
          <animate attributeName="r" values="3.5;4.8;3.5" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <!-- Radiating heat dissipation telemetry circles -->
        <ellipse cx="32" cy="5" rx="8" ry="2.5" fill="none" stroke="#22d3ee" stroke-width="0.6" opacity="0">
          <animate attributeName="rx" values="8;24" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur="2s" repeatCount="indefinite" />
        </ellipse>
      </g>

      <!-- Angled Pro-Grade Syringe Applier (Applied at 38 degrees) -->
      <g transform="rotate(-38, 48, 38)">
        <!-- Plunger shaft & Finger Handles -->
        <!-- Top Finger Ring Bar -->
        <rect x="42" y="-10" width="16" height="4" rx="1.5" fill="url(#chromeGrad)" stroke="#334155" stroke-width="0.8" />
        <!-- Plunger Stem Shaft -->
        <rect x="48" y="-6" width="4" height="24" fill="url(#chromeGrad)" />
        
        <!-- Syringe Main Body (Thick Glass Cylinder) -->
        <rect x="41" y="14" width="18" height="40" rx="3" fill="rgba(30, 41, 59, 0.75)" stroke="#22d3ee" stroke-width="1.8" />
        
        <!-- Volumetric Ruler Graduation Ticks on glass barrel -->
        <line x1="43" y1="20" x2="48" y2="20" stroke="#0891b2" stroke-width="0.8" />
        <line x1="43" y1="26" x2="46" y2="26" stroke="#0891b2" stroke-width="0.8" />
        <line x1="43" y1="32" x2="48" y2="32" stroke="#0891b2" stroke-width="0.8" />
        <line x1="43" y1="38" x2="46" y2="38" stroke="#0891b2" stroke-width="0.8" />
        <line x1="43" y1="44" x2="48" y2="44" stroke="#0891b2" stroke-width="0.8" />
        
        <!-- Internal Plunger Rubber Seal Head (Moving dynamically) -->
        <rect x="43" y="18" width="14" height="6" rx="1" fill="#475569" stroke="#1e293b" stroke-width="0.5">
          <animate attributeName="y" values="18;26;18" dur="3s" repeatCount="indefinite" />
        </rect>
        
        <!-- High-Performance Thermal Paste Gel inside Syringe (Volume shifts) -->
        <rect x="43" y="24" width="14" height="26" fill="url(#pasteComp)" opacity="0.9">
          <animate attributeName="height" values="26;18;26" dur="3s" repeatCount="indefinite" />
          <animate attributeName="y" values="24;32;24" dur="3s" repeatCount="indefinite" />
        </rect>
        
        <!-- Precision Application Needle Tip -->
        <path d="M 47 54 L 53 54 L 51 64 L 49 64 Z" fill="url(#chromeGrad)" stroke="#334155" stroke-width="0.8" />
        
        <!-- Oozing Liquid Metal teardrop at the tip -->
        <circle cx="50" cy="65" r="2" fill="#fff" style="filter: drop-shadow(0 0 3px #22d3ee);">
          <animate attributeName="r" values="1.5;3;1.5" dur="1.5s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>`;
  }

  function getCableAdapterIconSvg() {
    return `<svg width="125" height="110" viewBox="0 0 110 100" style="filter: drop-shadow(0 0 25px rgba(249, 115, 22, 0.85));">
      <defs>
        <!-- Warm Orange Ambient Glow -->
        <radialGradient id="cableAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f97316" stop-opacity="0.35" />
          <stop offset="60%" stop-color="#f59e0b" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Gold plating pin gradient -->
        <linearGradient id="goldPlating" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="50%" stop-color="#fef08a" />
          <stop offset="100%" stop-color="#d97706" />
        </linearGradient>
        <!-- CNC Anodized Gunmetal Casing -->
        <linearGradient id="metalCasing" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569" />
          <stop offset="50%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <!-- Neon Fire data stream -->
        <linearGradient id="fireStream" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ef4444" />
          <stop offset="50%" stop-color="#f97316" />
          <stop offset="100%" stop-color="#eab308" />
        </linearGradient>
      </defs>

      <!-- Ambient Glow Background -->
      <circle cx="55" cy="50" r="45" fill="url(#cableAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Digital Tech Interface Rings in background -->
      <circle cx="55" cy="50" r="40" fill="none" stroke="#f97316" stroke-width="0.6" stroke-dasharray="2 12" opacity="0.35">
        <animateTransform attributeName="transform" type="rotate" from="0 55 50" to="360 55 50" dur="15s" repeatCount="indefinite" />
      </circle>

      <!-- Braided Cable Path with Neon flow -->
      <!-- High-thickness carbon sleeved braided cable bridging USB-C to adapter block -->
      <path d="M 28 62 C 38 78 72 78 82 62" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round" />
      <path d="M 28 62 C 38 78 72 78 82 62" fill="none" stroke="#475569" stroke-width="5" stroke-dasharray="3 3" stroke-linecap="round" opacity="0.8" />
      
      <!-- Inside-cable active data flow signal line -->
      <path d="M 28 62 C 38 78 72 78 82 62" fill="none" stroke="url(#fireStream)" stroke-width="1.8" stroke-dasharray="4 12" stroke-linecap="round">
        <animate attributeName="stroke-dashoffset" values="24;0" dur="1.2s" repeatCount="indefinite" />
      </path>

      <!-- Left Side: USB-C Male Connector Head -->
      <g transform="translate(11, 40) rotate(-22 10 10)">
        <!-- Rubber strain relief boot -->
        <rect x="14" y="6" width="6" height="8" fill="#334155" rx="1.5" />
        <rect x="18" y="7" width="4" height="6" fill="#1e293b" rx="1" />
        
        <!-- CNC Gunmetal Outer Shell -->
        <rect x="0" y="3" width="15" height="14" rx="2" fill="url(#metalCasing)" stroke="#f97316" stroke-width="1" />
        <line x1="4" y1="10" x2="11" y2="10" stroke="#f97316" stroke-width="0.8" opacity="0.7" />

        <!-- High-precision USB-C plug barrel -->
        <rect x="-8" y="5" width="8" height="10" rx="1.8" fill="#94a3b8" stroke="#475569" stroke-width="0.5" />
        <!-- Gold plated pins inside -->
        <rect x="-7" y="6.8" width="2" height="1" rx="0.3" fill="url(#goldPlating)" />
        <rect x="-7" y="9.2" width="2" height="1" rx="0.3" fill="url(#goldPlating)" />
        <rect x="-7" y="11.6" width="2" height="1" rx="0.3" fill="url(#goldPlating)" />
      </g>

      <!-- Right Side: DisplayPort/HDMI Female Hub Adapter Block -->
      <g transform="translate(76, 38) rotate(15 10 10)">
        <!-- Rubber strain relief boot -->
        <rect x="-6" y="7" width="7" height="10" rx="1.5" fill="#334155" />
        <!-- Premium Aluminum Casing Hub -->
        <rect x="0" y="2" width="24" height="20" rx="4" fill="url(#metalCasing)" stroke="#f59e0b" stroke-width="1.5" style="filter: drop-shadow(0 0 8px rgba(245, 158, 11, 0.4));" />
        <!-- Inner female connection port opening -->
        <rect x="16" y="6" width="8" height="12" rx="1.5" fill="#020617" stroke="#475569" stroke-width="0.8" />
        <line x1="20" y1="9" x2="20" y2="15" stroke="url(#goldPlating)" stroke-width="0.8" />

        <!-- Smart telemetry active connection LED -->
        <circle cx="8" cy="7" r="1.2" fill="#10b981" style="filter: drop-shadow(0 0 3px #10b981);">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" repeatCount="indefinite" />
        </circle>
      </g>

      <!-- Interactive glowing connection telemetry lines crossing the center bridge -->
      <g stroke="url(#fireStream)" stroke-width="0.8" fill="none" opacity="0.6">
        <path d="M 45 42 Q 55 32 65 42" stroke-dasharray="2 6">
          <animate attributeName="stroke-dashoffset" values="16;0" dur="0.8s" repeatCount="indefinite" />
        </path>
      </g>
    </svg>`;
  }

  function getCpuIconSvg() {
    return `<svg width="120" height="120" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(6, 182, 212, 0.85));">
      <defs>
        <!-- Deep Cyan Tech Ambient Aura -->
        <radialGradient id="cpuAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#3b82f6" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Silicon Processor Die Gradient -->
        <linearGradient id="dieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe" />
          <stop offset="50%" stop-color="#8b5cf6" />
          <stop offset="100%" stop-color="#ec4899" />
        </linearGradient>
        <!-- Anodized Nickel Metal IHS -->
        <linearGradient id="ihsMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#64748b" />
          <stop offset="30%" stop-color="#e2e8f0" />
          <stop offset="50%" stop-color="#cbd5e1" />
          <stop offset="85%" stop-color="#475569" />
          <stop offset="100%" stop-color="#1e293b" />
        </linearGradient>
        <!-- Gold contact pads -->
        <linearGradient id="goldCap" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="50%" stop-color="#fef08a" />
          <stop offset="100%" stop-color="#d97706" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Aura -->
      <circle cx="50" cy="50" r="45" fill="url(#cpuAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Holographic HUD Telemetry Grid -->
      <g stroke="#00f2fe" fill="none" opacity="0.4">
        <!-- Outer Rotating HUD Circle -->
        <circle cx="50" cy="50" r="42" stroke-width="0.8" stroke-dasharray="6 14 3 6">
          <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="12s" repeatCount="indefinite" />
        </circle>
        <!-- Inner HUD Circle -->
        <circle cx="50" cy="50" r="37.5" stroke-width="0.6" stroke-dasharray="2 10">
          <animateTransform attributeName="transform" type="rotate" from="360 50 50" to="0 50 50" dur="8s" repeatCount="indefinite" />
        </circle>
      </g>

      <!-- Gold Plated PCB Substrate Connector Pins around the edge -->
      <g stroke="url(#goldCap)" stroke-width="1.8" opacity="0.9">
        <!-- Top and Bottom Pin Rows -->
        <path d="M18,9 V12 M26,9 V12 M34,9 V12 M42,9 V12 M50,9 V12 M58,9 V12 M66,9 V12 M74,9 V12 M82,9 V12" />
        <path d="M18,88 V91 M26,88 V91 M34,88 V91 M42,88 V91 M50,88 V91 M58,88 V91 M66,88 V91 M74,88 V91 M82,88 V91" />
        <!-- Left and Right Pin Rows -->
        <path d="M9,18 H12 M9,26 H12 M9,34 H12 M9,42 H12 M9,50 H12 M9,58 H12 M9,66 H12 M9,74 H12 M9,82 H12" />
        <path d="M88,18 H91 M88,26 H91 M88,34 H91 M88,42 H91 M88,50 H91 M88,58 H91 M88,66 H91 M88,74 H91 M88,82 H91" />
      </g>

      <!-- Main Silicon CPU substrate and IHS Cover -->
      <g transform-origin="50 50">
        <!-- Heavy Green/Slate Fibrous PCB Board -->
        <rect x="13" y="13" width="74" height="74" rx="6" fill="#0f172a" stroke="#1e293b" stroke-width="2.5" />
        
        <!-- Gold Micro Capacitors soldered directly on the substrate corners -->
        <rect x="18" y="18" width="4" height="3" rx="0.5" fill="url(#goldCap)" />
        <rect x="18" y="79" width="4" height="3" rx="0.5" fill="url(#goldCap)" />
        <rect x="78" y="18" width="4" height="3" rx="0.5" fill="url(#goldCap)" />
        <rect x="78" y="79" width="4" height="3" rx="0.5" fill="url(#goldCap)" />

        <!-- Anodized Nickel Metal Integrated Heat Spreader (IHS) Cover -->
        <polygon points="24,24 76,24 81,30 81,70 76,76 24,76 19,70 19,30" fill="url(#ihsMetal)" stroke="#475569" stroke-width="1.2" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.5));" />

        <!-- Laser-Etched Technical Channels on the IHS plate -->
        <rect x="28" y="28" width="44" height="44" rx="2" fill="none" stroke="#64748b" stroke-width="0.8" opacity="0.6" />
        <line x1="24" y1="50" x2="32" y2="50" stroke="#64748b" stroke-width="0.8" opacity="0.5" />
        <line x1="68" y1="50" x2="76" y2="50" stroke="#64748b" stroke-width="0.8" opacity="0.5" />

        <!-- Central High-Tech Silicon Die Processor Core (Exposed glowing die) -->
        <rect x="35" y="35" width="30" height="30" rx="3" fill="#020617" stroke="url(#dieGrad)" stroke-width="1.8" />
        
        <!-- Micro Processing Matrix Grid dots inside the die -->
        <g opacity="0.85">
          <rect x="40" y="40" width="20" height="20" rx="1.5" fill="url(#dieGrad)">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
          </rect>
          <!-- Rotating fiber optic indicator lines -->
          <circle cx="50" cy="50" r="6" fill="none" stroke="#fff" stroke-dasharray="2 4" stroke-width="1">
            <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="50" cy="50" r="2.5" fill="#fff" />
        </g>
        
        <!-- Subtle pulsing breath scale transform -->
        <animateTransform attributeName="transform" type="scale" values="0.97;1.015;0.97" dur="2.2s" repeatCount="indefinite" />
      </g>
    </svg>`;
  }

  function getGpuIconSvg() {
    return `<svg width="140" height="90" viewBox="0 0 140 90" style="filter: drop-shadow(0 0 25px rgba(34, 197, 94, 0.85));">
      <defs>
        <!-- Intense Neon Green Tech Aura -->
        <radialGradient id="gpuAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#22c55e" stop-opacity="0.38" />
          <stop offset="65%" stop-color="#06b6d4" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Anodized Stealth Gunmetal Shroud -->
        <linearGradient id="shroudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1e293b" />
          <stop offset="40%" stop-color="#0f172a" />
          <stop offset="100%" stop-color="#020617" />
        </linearGradient>
        <!-- Brushed Aluminium Metal Bracket -->
        <linearGradient id="bracketMetal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#94a3b8" />
          <stop offset="50%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <!-- Fluid RGB LED Lightbar Sweep -->
        <linearGradient id="gpuArgb" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#22c55e">
            <animate attributeName="stop-color" values="#22c55e;#06b6d4;#d946ef;#22c55e" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="50%" stop-color="#06b6d4">
            <animate attributeName="stop-color" values="#06b6d4;#d946ef;#22c55e;#06b6d4" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#d946ef">
            <animate attributeName="stop-color" values="#d946ef;#22c55e;#06b6d4;#d946ef" dur="4s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <!-- Fan blade gradient -->
        <linearGradient id="bladeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#475569" opacity="0.9" />
          <stop offset="100%" stop-color="#0f172a" opacity="0.95" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Workstation Glow -->
      <circle cx="70" cy="45" r="45" fill="url(#gpuAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Sci-Fi HUD Framing telemetry paths -->
      <path d="M 6,15 L 2,15 L 2,75 L 6,75" fill="none" stroke="#06b6d4" stroke-width="1" opacity="0.35" />
      <path d="M 134,15 L 138,15 L 138,75 L 134,75" fill="none" stroke="#06b6d4" stroke-width="1" opacity="0.35" />

      <!-- Active data rendering pulse waves behind card -->
      <g stroke="#22c55e" stroke-width="0.8" fill="none" opacity="0.3">
        <path d="M 12,20 Q 30,12 60,20 T 128,20">
          <animate attributeName="stroke-dashoffset" values="30;0" dur="1.5s" repeatCount="indefinite" />
        </path>
      </g>

      <!-- Main Graphics Card Body -->
      <g>
        <!-- Golden PCIe Express 5.0 Fingers -->
        <rect x="26" y="73" width="88" height="4.5" fill="#eab308" stroke="#ca8a04" stroke-width="0.6" stroke-dasharray="1.2 0.6" />
        <rect x="18" y="73" width="6" height="4.5" fill="#eab308" stroke="#ca8a04" stroke-width="0.6" />

        <!-- Double-width steel back bracket -->
        <rect x="8" y="20" width="3.5" height="50" rx="0.5" fill="url(#bracketMetal)" stroke="#334155" stroke-width="0.5" />
        
        <!-- Premium Shroud Armor Outer Chassis -->
        <rect x="10" y="16" width="120" height="56" rx="8" fill="url(#shroudGrad)" stroke="url(#gpuArgb)" stroke-width="2.2" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.55));" />

        <!-- Cyberpunk Accent Stripes & Ventilation Details -->
        <polygon points="12,25 24,19 32,25" fill="#334155" opacity="0.3" />
        <polygon points="128,63 116,69 108,63" fill="#334155" opacity="0.3" />

        <!-- Top Addressable Neon RGB LED strip -->
        <rect x="22" y="20.5" width="96" height="3" rx="1.5" fill="url(#gpuArgb)" style="filter: drop-shadow(0 0 5px rgba(64, 229, 94, 0.8));">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="1.5s" repeatCount="indefinite" />
        </rect>

        <!-- Dynamic Holographic Logo plate on right -->
        <text x="114" y="32" fill="#06b6d4" font-family="sans-serif" font-size="4.5" font-weight="bold" letter-spacing="0.5" style="filter: drop-shadow(0 0 3px #06b6d4);">
          RTX
          <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
        </text>

        <!-- 3 x Active Turbo Fan Units with Physics-conforming rotations -->
        
        <!-- Left Fan Unit (cx:36, cy:47) - Rotates Clockwise -->
        <g transform="translate(36, 47)">
          <!-- Fan outer ring track -->
          <circle cx="0" cy="0" r="14" fill="none" stroke="#22c55e" stroke-width="0.8" stroke-dasharray="4 6" opacity="0.5" />
          <circle cx="0" cy="0" r="4.2" fill="#0f172a" stroke="#06b6d4" stroke-width="1" />
          <g transform-origin="0 0">
            <!-- 9 aerodynamic fan blades -->
            <path d="M-1.8,-12 L1.8,-12 L2.5,0 L-2.5,0 Z M-12,-1.8 L-12,1.8 L0,2.5 L0,-2.5 Z M1.8,12 L-1.8,12 L-2.5,0 L2.5,0 Z M12,1.8 L12,-1.8 L0,-2.5 L0,2.5 Z" fill="url(#bladeGrad)" />
            <path d="M-7.5,-7.5 L-6,-9 L0,0 Z M7.5,7.5 L6,9 L0,0 Z M-7.5,7.5 L-9,6 L0,0 Z M7.5,-7.5 L9,-6 L0,0 Z" fill="url(#bladeGrad)" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.6s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- Center Fan Unit (cx:70, cy:47) - Rotates Counter-Clockwise -->
        <g transform="translate(70, 47)">
          <!-- Fan outer ring track -->
          <circle cx="0" cy="0" r="14" fill="none" stroke="#06b6d4" stroke-width="0.8" stroke-dasharray="4 6" opacity="0.5" />
          <circle cx="0" cy="0" r="4.2" fill="#0f172a" stroke="#22c55e" stroke-width="1" />
          <g transform-origin="0 0">
            <path d="M-1.8,-12 L1.8,-12 L2.5,0 L-2.5,0 Z M-12,-1.8 L-12,1.8 L0,2.5 L0,-2.5 Z M1.8,12 L-1.8,12 L-2.5,0 L2.5,0 Z M12,1.8 L12,-1.8 L0,-2.5 L0,2.5 Z" fill="url(#bladeGrad)" />
            <path d="M-7.5,-7.5 L-6,-9 L0,0 Z M7.5,7.5 L6,9 L0,0 Z M-7.5,7.5 L-9,6 L0,0 Z M7.5,-7.5 L9,-6 L0,0 Z" fill="url(#bladeGrad)" />
            <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="0.6s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- Right Fan Unit (cx:104, cy:47) - Rotates Clockwise -->
        <g transform="translate(104, 47)">
          <!-- Fan outer ring track -->
          <circle cx="0" cy="0" r="14" fill="none" stroke="#22c55e" stroke-width="0.8" stroke-dasharray="4 6" opacity="0.5" />
          <circle cx="0" cy="0" r="4.2" fill="#0f172a" stroke="#06b6d4" stroke-width="1" />
          <g transform-origin="0 0">
            <path d="M-1.8,-12 L1.8,-12 L2.5,0 L-2.5,0 Z M-12,-1.8 L-12,1.8 L0,2.5 L0,-2.5 Z M1.8,12 L-1.8,12 L-2.5,0 L2.5,0 Z M12,1.8 L12,-1.8 L0,-2.5 L0,2.5 Z" fill="url(#bladeGrad)" />
            <path d="M-7.5,-7.5 L-6,-9 L0,0 Z M7.5,7.5 L6,9 L0,0 Z M-7.5,7.5 L-9,6 L0,0 Z M7.5,-7.5 L9,-6 L0,0 Z" fill="url(#bladeGrad)" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.6s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- diagnostic connection telemetry light -->
        <circle cx="118" cy="20.5" r="1" fill="#22c55e" style="filter: drop-shadow(0 0 2px #22c55e);">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1s" repeatCount="indefinite" />
        </circle>
        
        <!-- Premium Dual 16-Pin Power inputs with wires connected -->
        <rect x="76" y="12" width="8" height="4.5" fill="#1e293b" stroke="#475569" stroke-width="0.5" />
        <rect x="86" y="12" width="8" height="4.5" fill="#1e293b" stroke="#475569" stroke-width="0.5" />
        <line x1="80" y1="12" x2="80" y2="8" stroke="#ca8a04" stroke-width="0.7" />
        <line x1="90" y1="12" x2="90" y2="8" stroke="#ca8a04" stroke-width="0.7" />
      </g>
    </svg>`;
  }

  function getRamIconSvg() {
    return `<svg width="130" height="65" viewBox="0 0 130 65" style="filter: drop-shadow(0 0 25px rgba(168, 85, 247, 0.85));">
      <defs>
        <!-- High-frequency Ultraviolet Aura -->
        <radialGradient id="ramAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#a855f7" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#3b82f6" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Anodized Carbon Slate Heat Shield -->
        <linearGradient id="heatShield" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="50%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#090d16" />
        </linearGradient>
        <!-- Premium Dual-Tone brushed metal accent -->
        <linearGradient id="brushedAccent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#64748b" />
          <stop offset="50%" stop-color="#cbd5e1" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <!-- Hyper DDR5 High-speed gold contact pins -->
        <linearGradient id="ddr5Gold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#eab308" />
          <stop offset="50%" stop-color="#fef08a" />
          <stop offset="100%" stop-color="#ca8a04" />
        </linearGradient>
        <!-- Fluid Multi-Color Addressable RGB Light Flow -->
        <linearGradient id="argbFlow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ec4899">
            <animate attributeName="stop-color" values="#ec4899;#3b82f6;#10b981;#a855f7;#ec4899" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="50%" stop-color="#3b82f6">
            <animate attributeName="stop-color" values="#3b82f6;#10b981;#a855f7;#ec4899;#3b82f6" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#a855f7">
            <animate attributeName="stop-color" values="#a855f7;#ec4899;#3b82f6;#10b981;#a855f7" dur="4s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="65" cy="32" r="35" fill="url(#ramAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2.2s" repeatCount="indefinite" />
      </circle>

      <!-- High-Frequency Data Telemetry Particles rising up from trace lanes -->
      <g fill="#ec4899" opacity="0.8">
        <circle cx="28" cy="45" r="0.8">
          <animate attributeName="cy" values="45;12" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.9;0" dur="1.8s" repeatCount="indefinite" />
        </circle>
        <circle cx="62" cy="42" r="1">
          <animate attributeName="cy" values="42;8" dur="2s" begin="0.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.9;0" dur="2s" begin="0.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="98" cy="46" r="0.8">
          <animate attributeName="cy" values="46;14" dur="1.5s" begin="0.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.9;0" dur="1.5s" begin="0.8s" repeatCount="indefinite" />
        </circle>
      </g>

      <!-- High-Performance Quad-Channel Staggered DDR5 RAM Kit -->
      <!-- Staggered Memory Module 3 (Background - Deepest) -->
      <g transform="translate(6, 12)" opacity="0.4">
        <rect x="10" y="10" width="94" height="26" rx="2" fill="url(#heatShield)" stroke="#475569" stroke-width="0.8" />
        <rect x="13" y="6" width="88" height="5" rx="1.5" fill="url(#argbFlow)" />
      </g>

      <!-- Staggered Memory Module 2 (Background - Middle) -->
      <g transform="translate(14, 18)" opacity="0.6">
        <rect x="10" y="10" width="94" height="26" rx="2" fill="url(#heatShield)" stroke="#475569" stroke-width="0.8" />
        <rect x="13" y="6" width="88" height="5" rx="1.5" fill="url(#argbFlow)" />
      </g>

      <!-- Primary Foremost Memory Module 1 (Highest Fidelity Detail) -->
      <g transform="translate(22, 24)">
        <!-- Green/Black Base PCB edge showing on bottom -->
        <rect x="10" y="27" width="94" height="6" rx="1" fill="#0f172a" stroke="#1e293b" stroke-width="0.6" />
        
        <!-- Gold DDR5 Landing Socket Pin Tracks -->
        <line x1="12" y1="31" x2="102" y2="31" stroke="url(#ddr5Gold)" stroke-width="1.8" stroke-dasharray="1.2 0.8" />

        <!-- Anodized Slate Carbon Heatspreader Body -->
        <rect x="10" y="5" width="94" height="23" rx="2.5" fill="url(#heatShield)" stroke="#475569" stroke-width="0.8" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.55));" />

        <!-- Dual-Tone Brushed Aluminum Accent Armor Plate -->
        <polygon points="18,12 86,12 92,23 24,23" fill="url(#brushedAccent)" opacity="0.18" />
        
        <!-- Symmetrical micro heatsink ventilation fins -->
        <g stroke="#1e293b" stroke-width="1" opacity="0.8">
          <line x1="26" y1="9" x2="26" y2="20" />
          <line x1="32" y1="9" x2="32" y2="20" />
          <line x1="38" y1="9" x2="38" y2="20" />
          <line x1="76" y1="9" x2="76" y2="20" />
          <line x1="82" y1="9" x2="82" y2="20" />
          <line x1="88" y1="9" x2="88" y2="20" />
        </g>
        
        <!-- High-End Fluid ARGB Lightbar spanning the top edge -->
        <rect x="13" y="1.5" width="88" height="4.5" rx="1.8" fill="url(#argbFlow)" style="filter: drop-shadow(0 0 5px rgba(236, 72, 153, 0.8));">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="1.5s" repeatCount="indefinite" />
        </rect>
        
        <!-- Laser-cut structural crosshairs on lightbar -->
        <rect x="42" y="1" width="30" height="2" rx="0.5" fill="rgba(255,255,255,0.3)" />
      </g>
    </svg>`;
  }

  function getStorageIconSvg() {
    return `<svg width="100" height="100" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 28px rgba(245, 158, 11, 0.85));">
      <defs>
        <!-- High-Intensity Gold Ambient Aura -->
        <radialGradient id="extGoldAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#d97706" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Rugged Armor Slate Casing Gradient -->
        <linearGradient id="extChassis" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#374151" />
          <stop offset="50%" stop-color="#1f2937" />
          <stop offset="100%" stop-color="#111827" />
        </linearGradient>
        <!-- Intense LED light bar gradient -->
        <linearGradient id="ledBarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="50%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#fbbf24" />
        </linearGradient>
        <!-- Diagonal rib pattern for rubberized grip -->
        <pattern id="ribPattern" width="6" height="6" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="6" y2="0" stroke="#090d16" stroke-width="1.8" opacity="0.65" />
        </pattern>
        <!-- Volumetric laser gradient -->
        <linearGradient id="extLaser" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0" />
          <stop offset="50%" stop-color="#fbbf24" stop-opacity="1" />
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Workstation Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#extGoldAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- External Portable SSD Module -->
      <g>
        <!-- Sinuous, Braided Host USB-C Cable exiting from bottom -->
        <path d="M 50,86 Q 42,94 30,94 T 12,85" fill="none" stroke="#4b5563" stroke-width="3" stroke-linecap="round" opacity="0.8" />
        <path d="M 50,86 Q 42,94 30,94 T 12,85" fill="none" stroke="#fbbf24" stroke-width="1" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.5">
          <animate attributeName="stroke-dashoffset" values="10;0" dur="1s" repeatCount="indefinite" />
        </path>

        <!-- Anodized Carabiner / Lanyard Loop Hole (Upper Left) -->
        <circle cx="28" cy="22" r="6" fill="#111827" stroke="#fbbf24" stroke-width="1.8" style="filter: drop-shadow(0 0 4px rgba(251,191,36,0.5));" />
        <circle cx="28" cy="22" r="3" fill="#090d16" />

        <!-- Ruggedized Armor Casing Main Body -->
        <rect x="22" y="12" width="56" height="74" rx="10" fill="url(#extChassis)" stroke="#fbbf24" stroke-width="2.2" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.65));" />
        
        <!-- Rubberized Grip Friction Traction Inset Panel -->
        <rect x="26" y="16" width="48" height="66" rx="8" fill="url(#ribPattern)" stroke="rgba(251, 191, 36, 0.15)" stroke-width="1.2" />

        <!-- Smart OLED Telemetry Screen (Exposed Center-Right) -->
        <g transform="translate(50, 36)">
          <rect x="-18" y="-9" width="36" height="18" rx="2" fill="#090d16" stroke="rgba(251,191,36,0.3)" stroke-width="0.8" />
          <text x="0" y="-2" font-family="monospace" font-size="4.5" font-weight="900" fill="#fbbf24" text-anchor="middle" letter-spacing="0.5">
            USB 3.2
          </text>
          <text x="0" y="5" font-family="'Courier New', monospace" font-size="3.5" font-weight="bold" fill="#fff" text-anchor="middle">
            10 Gb/s
          </text>
          <!-- Tiny diagnostic sine wave ripple inside OLED -->
          <path d="M -14,2 Q -10,0 -6,2 T 2,2 T 10,2" fill="none" stroke="#fbbf24" stroke-width="0.5" opacity="0.6">
            <animate attributeName="d" values="
              M -14,2 Q -10,0 -6,2 T 2,2 T 10,2;
              M -14,2 Q -10,4 -6,2 T 2,2 T 10,2;
              M -14,2 Q -10,0 -6,2 T 2,2 T 10,2" dur="1s" repeatCount="indefinite" />
          </path>
        </g>

        <!-- Vertical Neon Venting Grilles (Illuminated Core Cooling) -->
        <line x1="32" y1="52" x2="32" y2="72" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" opacity="0.8">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
        </line>
        <line x1="68" y1="52" x2="68" y2="72" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" opacity="0.8" style="animation-delay: 0.75s">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
        </line>

        <!-- High-Intensity Active Data Telemetry Light Bar (Pulsing Amber) -->
        <g transform="translate(50, 78)">
          <rect x="-16" y="-1.5" width="32" height="3" rx="1" fill="url(#ledBarGrad)" style="filter: drop-shadow(0 0 4px #fbbf24);" />
          <circle cx="0" cy="0" r="1" fill="#fff">
            <animate attributeName="opacity" values="0.2;1;0.2" dur="0.25s" repeatCount="indefinite" />
          </circle>
        </g>

        <!-- Dual Diagnostic System LEDs -->
        <!-- Link Status LED (Constant Green) -->
        <circle cx="68" cy="22" r="1.2" fill="#10b981" style="filter: drop-shadow(0 0 2px #10b981);" />
        <!-- Data Link busy LED (Blinking Orange-Crimson) -->
        <circle cx="68" cy="27" r="1.2" fill="#ef4444" style="filter: drop-shadow(0 0 2px #ef4444);">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="0.18s" repeatCount="indefinite" />
        </circle>

        <!-- Premium Gold-plated USB-C Input Socket (Bottom cutout interface) -->
        <rect x="42" y="84" width="16" height="4" rx="1.5" fill="#09070f" stroke="#fbbf24" stroke-width="0.8" />
        <line x1="45" y1="86" x2="55" y2="86" stroke="#fbbf24" stroke-width="0.6" />

        <!-- Volumetric Laser Waves emitting outwards in background -->
        <path d="M 30,50 Q 50,56 70,50" fill="none" stroke="url(#extLaser)" stroke-width="1.5">
          <animate attributeName="stroke-dashoffset" values="40;0" dur="1.2s" repeatCount="indefinite" stroke-dasharray="15 25" />
        </path>
      </g>
    </svg>`;
  }

  function getMotherboardIconSvg() {
    return `<svg width="115" height="115" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(20, 184, 166, 0.85));">
      <defs>
        <!-- Cool Teal/Cyan Ambient Glow -->
        <radialGradient id="mbAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#0d9488" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Anodized Carbon Heatsinks -->
        <linearGradient id="heatsinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="60%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <!-- Armored Steel PCIe Slot -->
        <linearGradient id="armoredSteel" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#cbd5e1" />
          <stop offset="50%" stop-color="#94a3b8" />
          <stop offset="100%" stop-color="#475569" />
        </linearGradient>
        <!-- Addressable RGB Light Strip -->
        <linearGradient id="argbStrip" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#14b8a6" />
          <stop offset="50%" stop-color="#a855f7" />
          <stop offset="100%" stop-color="#ec4899" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Aura -->
      <circle cx="50" cy="50" r="45" fill="url(#mbAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Technological HUD Matrix -->
      <circle cx="50" cy="50" r="43" fill="none" stroke="#14b8a6" stroke-dasharray="4 14" stroke-width="0.8" opacity="0.3">
        <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="20s" repeatCount="indefinite" />
      </circle>

      <!-- Main PCB Structure -->
      <g>
        <!-- Deep Black/Charcoal Base PCB Board -->
        <rect x="10" y="10" width="80" height="80" rx="8" fill="#0b0f19" stroke="#14b8a6" stroke-width="2.2" />
        
        <!-- Gold trace circuit lines running across the board -->
        <path d="M 15,20 H 26 V 35 H 32" fill="none" stroke="#eab308" stroke-width="0.7" opacity="0.5" stroke-dasharray="2 3" />
        <path d="M 62,35 H 55 V 15" fill="none" stroke="#eab308" stroke-width="0.7" opacity="0.5" />
        <path d="M 35,58 H 15 V 72 H 22" fill="none" stroke="#14b8a6" stroke-width="0.8" stroke-dasharray="3 4" opacity="0.7">
          <animate attributeName="stroke-dashoffset" values="24;0" dur="2s" repeatCount="indefinite" />
        </path>

        <!-- Heavy Anodized VRM Heat Sinks (Cooling top/left of CPU socket) -->
        <!-- Top VRM Heatsink -->
        <rect x="25" y="14" width="36" height="8" fill="url(#heatsinkGrad)" stroke="#475569" stroke-width="0.8" />
        <line x1="28" y1="18" x2="58" y2="18" stroke="#14b8a6" stroke-width="1.2" style="filter: drop-shadow(0 0 3px #14b8a6);" />
        <!-- Left VRM Heatsink with Rear I/O Armor -->
        <polygon points="14,14 23,14 23,46 14,46" fill="url(#heatsinkGrad)" stroke="#475569" stroke-width="0.8" />
        <line x1="18" y1="18" x2="18" y2="42" stroke="#a855f7" stroke-width="1.2" opacity="0.8" />

        <!-- High-Performance CPU LGA Socket Area -->
        <rect x="28" y="25" width="26" height="26" rx="2" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
        <!-- Socket Load Plate details -->
        <rect x="32" y="29" width="18" height="18" fill="none" stroke="#14b8a6" stroke-width="0.8" stroke-dasharray="2 2" opacity="0.7" />
        <!-- Core diagnostic node indicator LED -->
        <circle cx="41" cy="38" r="1.8" fill="#fff" style="filter: drop-shadow(0 0 3px #14b8a6);">
          <animate attributeName="r" values="1.2;2.5;1.2" dur="1s" repeatCount="indefinite" />
        </circle>

        <!-- 4 x High-Density RAM DIMM Slots -->
        <!-- Slot Bases -->
        <rect x="58" y="16" width="3" height="38" rx="0.5" fill="#1e293b" />
        <rect x="62" y="16" width="3" height="38" rx="0.5" fill="#1e293b" />
        <rect x="66" y="16" width="3" height="38" rx="0.5" fill="#1e293b" />
        <rect x="70" y="16" width="3" height="38" rx="0.5" fill="#1e293b" />
        <!-- Dual-Channel Active Telemetry Glowing Bars (Slots 2 & 4 active) -->
        <line x1="63.5" y1="18" x2="63.5" y2="52" stroke="#14b8a6" stroke-width="1" opacity="0.9">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.2s" repeatCount="indefinite" />
        </line>
        <line x1="71.5" y1="18" x2="71.5" y2="52" stroke="#14b8a6" stroke-width="1" opacity="0.9">
          <animate attributeName="opacity" values="1;0.4;1" dur="1.2s" begin="0.3s" repeatCount="indefinite" />
        </line>

        <!-- Armored Metal PCIe 5.0 x16 Primary Slot -->
        <rect x="18" y="58" width="46" height="5" rx="1" fill="url(#armoredSteel)" stroke="#94a3b8" stroke-width="0.8" />
        <line x1="20" y1="60.5" x2="62" y2="60.5" stroke="#fff" stroke-width="0.8" stroke-dasharray="3 6">
          <animate attributeName="stroke-dashoffset" values="18;0" dur="1.2s" repeatCount="indefinite" />
        </line>
        
        <!-- Secondary PCIe Slot -->
        <rect x="18" y="74" width="46" height="4" rx="1" fill="#1e293b" stroke="#475569" stroke-width="0.8" />

        <!-- Premium Southbridge PCH Chipset Cover (Cyber Armor) -->
        <polygon points="68,60 84,60 84,82 72,82 68,76" fill="url(#heatsinkGrad)" stroke="#475569" stroke-width="1.2" />
        <!-- Glowing Cyber PCH Emblem -->
        <polygon points="73,66 79,66 76,72" fill="url(#argbStrip)" style="filter: drop-shadow(0 0 4px #14b8a6);" />
        
        <!-- Audio Shielding Trace Channel Line (Separated audio PCB section) -->
        <path d="M 12,50 Q 15,55 12,68 T 12,86" fill="none" stroke="#eab308" stroke-width="1" style="filter: drop-shadow(0 0 3px #eab308);" opacity="0.85">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite" />
        </path>
        
        <!-- Diagnostic Debug LED display showing active values -->
        <rect x="74" y="11" width="6" height="4" rx="0.5" fill="#020617" />
        <text x="77" y="14" fill="#ef4444" font-family="monospace" font-size="3" text-anchor="middle" font-weight="bold">
          A0
        </text>
      </g>
    </svg>`;
  }

  function getPsuIconSvg() {
    return `<svg width="100" height="100" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(249, 115, 22, 0.85));">
      <defs>
        <!-- Amber Cyber Ambient Aura -->
        <radialGradient id="psuAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f97316" stop-opacity="0.38" />
          <stop offset="65%" stop-color="#ef4444" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Steel-black textured metal chassis -->
        <linearGradient id="psuBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="50%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#090d16" />
        </linearGradient>
        <!-- Honeycomb venting pattern -->
        <pattern id="honeycomb" width="6" height="10.4" patternUnits="userSpaceOnUse" patternTransform="scale(0.8)">
          <path d="M 3 0 L 6 1.7 L 6 5.2 L 3 6.9 L 0 5.2 L 0 1.7 Z" fill="none" stroke="#475569" stroke-width="0.6" opacity="0.4" />
        </pattern>
        <!-- ARGB rainbow ring gradient -->
        <linearGradient id="psuRgb" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f97316">
            <animate attributeName="stop-color" values="#f97316;#ef4444;#3b82f6;#f97316" dur="3s" repeatCount="indefinite" />
          </stop>
          <stop offset="50%" stop-color="#3b82f6">
            <animate attributeName="stop-color" values="#3b82f6;#f97316;#ef4444;#3b82f6" dur="3s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#ef4444">
            <animate attributeName="stop-color" values="#ef4444;#3b82f6;#f97316;#ef4444" dur="3s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <!-- High-voltage gold gradient -->
        <linearGradient id="voltageGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fbbf24" />
          <stop offset="100%" stop-color="#d97706" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Workstation Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#psuAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- modular sleeved power cables emerging from backside -->
      <g stroke="url(#voltageGold)" stroke-width="1.8" fill="none" opacity="0.65">
        <path d="M 82,75 C 88,77 92,84 96,86">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1s" repeatCount="indefinite" stroke-dasharray="3 4" />
        </path>
        <path d="M 82,78 C 89,82 91,89 94,94">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="1.2s" begin="0.2s" repeatCount="indefinite" stroke-dasharray="3 4" />
        </path>
        <path d="M 82,71 C 86,72 90,75 95,76">
          <animate attributeName="stroke-dashoffset" values="20;0" dur="0.8s" begin="0.4s" repeatCount="indefinite" stroke-dasharray="3 4" />
        </path>
      </g>

      <!-- PSU Metal Case -->
      <g>
        <!-- Heavy Steel-black Outer Chassis -->
        <rect x="14" y="14" width="72" height="72" rx="8" fill="url(#psuBody)" stroke="#f97316" stroke-width="2.2" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.55));" />
        
        <!-- Honeycomb venting mesh texture -->
        <rect x="18" y="18" width="64" height="64" rx="6" fill="url(#honeycomb)" />

        <!-- Addressable RGB outer fan frame track -->
        <circle cx="50" cy="50" r="28" fill="none" stroke="url(#psuRgb)" stroke-width="1.2" style="filter: drop-shadow(0 0 5px rgba(249,115,22,0.8));" />

        <!-- Active Cooling Fan (Spinning) -->
        <g transform-origin="50 50">
          <g fill="#1e293b" opacity="0.88" stroke="#f97316" stroke-width="0.6">
            <!-- Central metallic cap -->
            <circle cx="50" cy="50" r="7" fill="url(#psuBody)" stroke="url(#psuRgb)" stroke-width="1.5" />
            <!-- High-airflow sweeping fan blades -->
            <path d="M 50,50 L 34,32 A 12,12 0 0,1 50,20 Z" />
            <path d="M 50,50 L 66,68 A 12,12 0 0,1 50,80 Z" />
            <path d="M 50,50 L 32,66 A 12,12 0 0,1 20,50 Z" />
            <path d="M 50,50 L 68,34 A 12,12 0 0,1 80,50 Z" />
          </g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" repeatCount="indefinite" />
        </g>

        <!-- Smart OLED Wattage Real-time Telemetry Panel -->
        <rect x="22" y="22" width="20" height="9" rx="1.5" fill="#020617" stroke="#475569" stroke-width="0.8" />
        <text x="32" y="28.5" fill="#22c55e" font-family="monospace" font-size="5" font-weight="bold" text-anchor="middle" style="filter: drop-shadow(0 0 2px #22c55e);">
          850W
          <animate attributeName="opacity" values="0.75;1;0.75" dur="1.5s" repeatCount="indefinite" />
        </text>

        <!-- Rocker Power Toggle Switch -->
        <rect x="66" y="21" width="10" height="11" rx="1" fill="#090d16" stroke="#475569" stroke-width="0.8" />
        <line x1="71" y1="21.5" x2="71" y2="31.5" stroke="#f97316" stroke-width="1.2" />
        <!-- On Indicator status dot -->
        <circle cx="71" cy="24" r="1" fill="#ef4444" />
        <circle cx="71" cy="28.5" r="1.2" fill="#22c55e" style="filter: drop-shadow(0 0 2px #22c55e);">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" />
        </circle>

        <!-- Power Status indicator LED -->
        <circle cx="21" cy="79" r="1.5" fill="#22c55e" style="filter: drop-shadow(0 0 3px #22c55e);">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="0.5s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>`;
  }

  function getCaseIconSvg() {
    return `<svg width="100" height="110" viewBox="0 0 100 110" style="filter: drop-shadow(0 0 28px rgba(249, 115, 22, 0.8));">
      <defs>
        <!-- Intense Sunset Amber Tech Aura -->
        <radialGradient id="caseAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f97316" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#ef4444" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Premium Dual-Tone Chasis Outer Frame -->
        <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f97316" />
          <stop offset="100%" stop-color="#ef4444" />
        </linearGradient>
        <!-- Addressable Neon RGB light streams -->
        <linearGradient id="rgbIntake" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f97316">
            <animate attributeName="stop-color" values="#f97316;#06b6d4;#d946ef;#f97316" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="50%" stop-color="#06b6d4">
            <animate attributeName="stop-color" values="#06b6d4;#d946ef;#f97316;#06b6d4" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#d946ef">
            <animate attributeName="stop-color" values="#d946ef;#f97316;#06b6d4;#d946ef" dur="4s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
      </defs>

      <!-- Background Ambient Workstation Glow -->
      <circle cx="50" cy="55" r="45" fill="url(#caseAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- CNC Anodized Support Feet/Stands with carbon grip pads -->
      <rect x="24" y="97" width="12" height="6.5" rx="1.8" fill="#1e293b" stroke="#f97316" stroke-width="0.8" />
      <rect x="64" y="97" width="12" height="6.5" rx="1.8" fill="#1e293b" stroke="#f97316" stroke-width="0.8" />
      <rect x="27" y="101" width="6" height="2.5" fill="#090d16" />
      <rect x="67" y="101" width="6" height="2.5" fill="#090d16" />

      <!-- Main Case Enclosure -->
      <g>
        <!-- Heavy steel dual-frame chassis outer border -->
        <rect x="18" y="8" width="64" height="90" rx="7" fill="#090d16" stroke="url(#chassisGrad)" stroke-width="2.5" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.6));" />
        
        <!-- Cyberpunk bezel ventilation slits (Front) -->
        <line x1="77" y1="16" x2="77" y2="90" stroke="#f97316" stroke-width="1.8" stroke-dasharray="3 3" opacity="0.6" />

        <!-- Interior Component Matrix (Behind Glass) -->
        
        <!-- Motherboard & CPU block background block -->
        <rect x="23" y="18" width="36" height="42" fill="#1e293b" opacity="0.3" rx="2" />
        
        <!-- RGB AIO Liquid Pump Block (Active glow) -->
        <circle cx="38" cy="34" r="5" fill="#020617" stroke="#06b6d4" stroke-width="1.2" style="filter: drop-shadow(0 0 3px #06b6d4);" />
        <circle cx="38" cy="34" r="2.5" fill="#06b6d4">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" />
        </circle>

        <!-- Vertical Mount Dual-Slot Graphics Card Visualizer -->
        <rect x="24" y="58" width="38" height="15" rx="2" fill="#1e293b" stroke="url(#rgbIntake)" stroke-width="1.2" opacity="0.9" />
        <!-- GPU Glowing fan shapes -->
        <circle cx="33" cy="65.5" r="4.5" fill="none" stroke="#f97316" stroke-width="0.6" stroke-dasharray="2 2" />
        <circle cx="45" cy="65.5" r="4.5" fill="none" stroke="#06b6d4" stroke-width="0.6" stroke-dasharray="2 2" />
        <circle cx="57" cy="65.5" r="4.5" fill="none" stroke="#f97316" stroke-width="0.6" stroke-dasharray="2 2" />

        <!-- High-fidelity Water Loop Braided tubing paths (Cyan/Blue) -->
        <path d="M 38,34 Q 52,24 50,48 T 40,70" fill="none" stroke="#06b6d4" stroke-width="2" opacity="0.85">
          <animate attributeName="stroke-dasharray" values="24,6;6,24;24,6" dur="2.5s" repeatCount="indefinite" />
        </path>
        <path d="M 38,34 Q 56,20 54,44 T 44,66" fill="none" stroke="#d946ef" stroke-width="1.2" opacity="0.6">
          <animate attributeName="stroke-dasharray" values="18,6;6,18;18,6" dur="2s" repeatCount="indefinite" />
        </path>

        <!-- Interior Fan 1 (RGB Ring Top Back) -->
        <g transform="translate(26, 26)">
          <circle cx="0" cy="0" r="8" fill="none" stroke="url(#rgbIntake)" stroke-width="1.2" />
          <g transform-origin="0 0">
            <!-- Sweeping fan blades -->
            <path d="M-1.2,-7 L1.2,-7 L1.8,0 L-1.8,0 Z M-7,-1.2 L-7,1.2 L0,1.8 L0,-1.8 Z M1.2,7 L-1.2,7 L-1.8,0 L1.8,0 Z M7,1.2 L7,-1.2 L0,-1.8 L0,1.8 Z" fill="#06b6d4" opacity="0.8" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- Interior Fan 2 (RGB Ring Lower Back) -->
        <g transform="translate(26, 46)">
          <circle cx="0" cy="0" r="8" fill="none" stroke="url(#rgbIntake)" stroke-width="1.2" />
          <g transform-origin="0 0">
            <path d="M-1.2,-7 L1.2,-7 L1.8,0 L-1.8,0 Z M-7,-1.2 L-7,1.2 L0,1.8 L0,-1.8 Z M1.2,7 L-1.2,7 L-1.8,0 L1.8,0 Z M7,1.2 L7,-1.2 L0,-1.8 L0,1.8 Z" fill="#d946ef" opacity="0.8" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.2s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- 3 x Front Intake Active Fans drawing telemetry winds -->
        
        <!-- Top Front Fan (cx:72, cy:26) -->
        <g transform="translate(72, 26)">
          <circle cx="0" cy="0" r="8" fill="none" stroke="url(#rgbIntake)" stroke-width="1.2" opacity="0.75" />
          <g transform-origin="0 0">
            <path d="M-1.2,-7 L1.2,-7 L1.8,0 L-1.8,0 Z M-7,-1.2 L-7,1.2 L0,1.8 L0,-1.8 Z M1.2,7 L-1.2,7 L-1.8,0 L1.8,0 Z M7,1.2 L7,-1.2 L0,-1.8 L0,1.8 Z" fill="url(#rgbIntake)" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.9s" repeatCount="indefinite" />
          </g>
        </g>
        
        <!-- Middle Front Fan (cx:72, cy:52) -->
        <g transform="translate(72, 52)">
          <circle cx="0" cy="0" r="8" fill="none" stroke="url(#rgbIntake)" stroke-width="1.2" opacity="0.75" />
          <g transform-origin="0 0">
            <path d="M-1.2,-7 L1.2,-7 L1.8,0 L-1.8,0 Z M-7,-1.2 L-7,1.2 L0,1.8 L0,-1.8 Z M1.2,7 L-1.2,7 L-1.8,0 L1.8,0 Z M7,1.2 L7,-1.2 L0,-1.8 L0,1.8 Z" fill="url(#rgbIntake)" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.8s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- Bottom Front Fan (cx:72, cy:78) -->
        <g transform="translate(72, 78)">
          <circle cx="0" cy="0" r="8" fill="none" stroke="url(#rgbIntake)" stroke-width="1.2" opacity="0.75" />
          <g transform-origin="0 0">
            <path d="M-1.2,-7 L1.2,-7 L1.8,0 L-1.8,0 Z M-7,-1.2 L-7,1.2 L0,1.8 L0,-1.8 Z M1.2,7 L-1.2,7 L-1.8,0 L1.8,0 Z M7,1.2 L7,-1.2 L0,-1.8 L0,1.8 Z" fill="url(#rgbIntake)" />
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1s" repeatCount="indefinite" />
          </g>
        </g>

        <!-- Premium Beveled Tempered Glass Window highlighting the build -->
        <rect x="22" y="14" width="44" height="78" rx="4" fill="rgba(6, 182, 212, 0.05)" stroke="rgba(255, 255, 255, 0.22)" stroke-width="1" style="filter: drop-shadow(0 0 10px rgba(6,182,212,0.15));" />
        
        <!-- Glass reflections / glare highlights -->
        <polygon points="23,15 48,15 32,91 23,91" fill="rgba(255, 255, 255, 0.03)" />
        <polygon points="56,15 65,15 54,91 45,91" fill="rgba(255, 255, 255, 0.02)" />

        <!-- Front panel Addressable RGB strip (Bezel accent) -->
        <path d="M 78,12 L 78,92" fill="none" stroke="url(#rgbIntake)" stroke-width="1.8" stroke-linecap="round" style="filter: drop-shadow(0 0 4px rgba(249,115,22,0.8));" />

        <!-- Front IO Smart telemetry LED indicators -->
        <circle cx="50" cy="11.5" r="1" fill="#22c55e" style="filter: drop-shadow(0 0 2px #22c55e);">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="0.8s" repeatCount="indefinite" />
        </circle>
        <circle cx="54" cy="11.5" r="0.8" fill="#06b6d4" />
      </g>
    </svg>`;
  }

  function getCoolingIconSvg() {
    return `<svg width="110" height="110" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(0, 242, 254, 0.8));">
      <defs>
        <!-- Background Ambient Aura -->
        <radialGradient id="coolAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.3" />
          <stop offset="60%" stop-color="#3498db" stop-opacity="0.1" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- CNC Pump Casing Gradient -->
        <radialGradient id="pumpBodyGrad" cx="30%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#334155" />
          <stop offset="60%" stop-color="#1e293b" />
          <stop offset="100%" stop-color="#090d16" />
        </radialGradient>
        <!-- Addressable RGB Light Flow -->
        <linearGradient id="coolGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe" />
          <stop offset="50%" stop-color="#3498db" />
          <stop offset="100%" stop-color="#9b59b6" />
        </linearGradient>
        <!-- Braided Tube Hose Gradients -->
        <linearGradient id="hoseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0f172a" />
          <stop offset="50%" stop-color="#475569" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Aura -->
      <circle cx="50" cy="50" r="45" fill="url(#coolAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Sleek Liquid Cooler Pump block & Braided Tubes -->
      <g>
        <!-- Liquid cooling thick black braided tubes extending to the side -->
        <!-- Upper Tube -->
        <path d="M 82 40 C 92 40 98 48 98 60 C 98 72 90 80 82 80" fill="none" stroke="url(#hoseGrad)" stroke-width="4.5" stroke-linecap="round" />
        <path d="M 82 40 C 92 40 98 48 98 60 C 98 72 90 80 82 80" fill="none" stroke="#3498db" stroke-width="1.2" stroke-dasharray="2 10" stroke-linecap="round" opacity="0.6">
          <animate attributeName="stroke-dashoffset" values="24;0" dur="1.5s" repeatCount="indefinite" />
        </path>
        <!-- Lower Tube -->
        <path d="M 82 46 C 88 46 92 52 92 60 C 92 68 88 74 82 74" fill="none" stroke="url(#hoseGrad)" stroke-width="4" stroke-linecap="round" />

        <!-- Anodized Metallic Radiator Fitting Joints -->
        <rect x="76" y="37" width="8" height="6" rx="1.5" fill="#475569" stroke="#3498db" stroke-width="0.8" />
        <rect x="76" y="43" width="8" height="6" rx="1.5" fill="#475569" stroke="#3498db" stroke-width="0.8" />
        
        <!-- Outer CNC Pump Block Chassis Housing -->
        <rect x="18" y="18" width="64" height="64" rx="16" fill="url(#pumpBodyGrad)" stroke="#1e293b" stroke-width="3" style="filter: drop-shadow(0 0 12px rgba(52, 152, 219, 0.4));" />
        
        <!-- Addressable RGB (ARGB) Halo Ring Frame -->
        <rect x="22" y="22" width="56" height="56" rx="12" fill="none" stroke="url(#coolGrad)" stroke-width="2" style="filter: drop-shadow(0 0 6px #00f2fe);">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
        </rect>

        <!-- Dynamic Circular Liquid Vortex Chamber -->
        <circle cx="50" cy="50" r="18" fill="#020617" stroke="#3498db" stroke-width="1.2" />

        <!-- Rotating Infinity-Mirror Hologram Rings inside Chamber -->
        <g transform-origin="50 50">
          <circle cx="50" cy="50" r="14" fill="none" stroke="#00f2fe" stroke-width="1.5" stroke-dasharray="8 12" opacity="0.8">
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite" />
          </circle>
          <circle cx="50" cy="50" r="10" fill="none" stroke="#9b59b6" stroke-width="1.2" stroke-dasharray="4 8" opacity="0.6">
            <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="3s" repeatCount="indefinite" />
          </circle>
        </g>
        
        <!-- Smart Holographic Digital Temperature Indicator Readout -->
        <g transform="translate(50, 53)">
          <!-- Glowing active digital telemetry text -->
          <text x="0" y="0" font-family="'Outfit', 'Inter', monospace" font-size="6.8" font-weight="bold" fill="#00f2fe" text-anchor="middle" letter-spacing="0.2" style="filter: drop-shadow(0 0 4px #00f2fe); font-family: monospace;">
            <animate attributeName="opacity" values="0.75;1;0.75" dur="1.2s" repeatCount="indefinite" />
            38°C
          </text>
          <!-- Active status indicator dot -->
          <circle cx="10" cy="-6" r="0.8" fill="#2ecc71">
            <animate attributeName="opacity" values="0.2;1;0.2" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </g>
      </g>
    </svg>`;
  }

  function getCaseFanIconSvg() {
    return `<svg width="115" height="115" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 28px rgba(139, 92, 246, 0.85));">
      <defs>
        <!-- High-Fidelity Ultraviolet Ambient Aura -->
        <radialGradient id="caseFanAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#ec4899" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Rainbow Flow ARGB Ring Gradient -->
        <linearGradient id="argbFanRainbow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#00f2fe">
            <animate attributeName="stop-color" values="#00f2fe;#ec4899;#a55eea;#00f2fe" dur="3s" repeatCount="indefinite" />
          </stop>
          <stop offset="50%" stop-color="#ec4899">
            <animate attributeName="stop-color" values="#ec4899;#a55eea;#00f2fe;#ec4899" dur="3s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#a55eea">
            <animate attributeName="stop-color" values="#a55eea;#00f2fe;#ec4899;#a55eea" dur="3s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
        <!-- Carbon Fiber frame pattern -->
        <pattern id="fanCarbonFrame" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#0f172a" />
          <rect width="2" height="2" fill="#1e293b" />
          <path d="M0,4 L4,0" stroke="#334155" stroke-width="0.5" opacity="0.2" />
        </pattern>
        <!-- Frosty Dynamic Translucent Turbine Blade Gradient -->
        <linearGradient id="turbineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(0, 242, 254, 0.85)" />
          <stop offset="50%" stop-color="rgba(165, 94, 234, 0.45)" />
          <stop offset="100%" stop-color="rgba(236, 72, 153, 0.15)" />
        </linearGradient>
      </defs>

      <!-- Background Ambient Glow -->
      <circle cx="50" cy="50" r="45" fill="url(#caseFanAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Outer 3D Fan Frame Casing Shell -->
      <g>
        <!-- Carbon Fiber Frame Outer Border -->
        <rect x="10" y="10" width="80" height="80" rx="12" fill="url(#fanCarbonFrame)" stroke="#8b5cf6" stroke-width="2" style="filter: drop-shadow(0 4px 12px rgba(0,0,0,0.6));" />
        
        <!-- Symmetrical anti-vibration mount pads with metallic hex pins -->
        <!-- Top Left Mount -->
        <rect x="13" y="13" width="10" height="10" rx="3" fill="#334155" stroke="#475569" stroke-width="0.8" />
        <circle cx="18" cy="18" r="2.5" fill="#0f172a" stroke="#00f2fe" stroke-width="1" />
        <!-- Top Right Mount -->
        <rect x="77" y="13" width="10" height="10" rx="3" fill="#334155" stroke="#475569" stroke-width="0.8" />
        <circle cx="82" cy="18" r="2.5" fill="#0f172a" stroke="#00f2fe" stroke-width="1" />
        <!-- Bottom Left Mount -->
        <rect x="13" y="77" width="10" height="10" rx="3" fill="#334155" stroke="#475569" stroke-width="0.8" />
        <circle cx="18" cy="82" r="2.5" fill="#0f172a" stroke="#00f2fe" stroke-width="1" />
        <!-- Bottom Right Mount -->
        <rect x="77" y="77" width="10" height="10" rx="3" fill="#334155" stroke="#475569" stroke-width="0.8" />
        <circle cx="82" cy="82" r="2.5" fill="#0f172a" stroke="#00f2fe" stroke-width="1" />

        <!-- Interior Circular Air Duct Chamber Cutout -->
        <circle cx="50" cy="50" r="36" fill="#020617" stroke="#1e293b" stroke-width="1.8" />

        <!-- Concentric Addressable RGB Outer Glowing Halo Track -->
        <circle cx="50" cy="50" r="34" fill="none" stroke="url(#argbFanRainbow)" stroke-width="2.2" style="filter: drop-shadow(0 0 6px rgba(139,92,246,0.85));">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="1.5s" repeatCount="indefinite" />
        </circle>

        <!-- Dynamic High-Velocity Airflow Spinning Blade Assembly -->
        <g transform-origin="50 50">
          <!-- Premium Fan Center Spindle Hub Cap -->
          <circle cx="50" cy="50" r="11" fill="url(#fanCarbonFrame)" stroke="url(#argbFanRainbow)" stroke-width="1.5" style="filter: drop-shadow(0 0 5px #8b5cf6);" />
          <circle cx="50" cy="50" r="6" fill="#020617" stroke="#00f2fe" stroke-width="0.8" />
          <!-- Inner Mini ARGB Glowing Ring -->
          <circle cx="50" cy="50" r="8" fill="none" stroke="url(#argbFanRainbow)" stroke-width="0.8" opacity="0.8" />

          <!-- Sickle-shaped Frosty Turbine Blades -->
          <g>
            <path d="M 50 38 C 43 18 20 22 22 36 C 22 42 36 46 50 49 Z" fill="url(#turbineGrad)" opacity="0.9" />
            <path d="M 50 62 C 57 82 80 78 78 64 C 78 58 64 54 50 51 Z" fill="url(#turbineGrad)" opacity="0.9" />
            <path d="M 38 50 C 18 57 22 80 36 78 C 42 78 46 64 49 50 Z" fill="url(#turbineGrad)" opacity="0.9" />
            <path d="M 62 50 C 82 43 78 20 64 22 C 58 22 54 36 51 50 Z" fill="url(#turbineGrad)" opacity="0.9" />
            
            <path d="M 50 39 C 45 23 28 25 30 36 C 30 41 41 45 50 49 Z" fill="rgba(255,255,255,0.25)" />
            <path d="M 50 61 C 55 77 72 75 70 64 C 70 59 59 55 50 51 Z" fill="rgba(255,255,255,0.25)" />
            <path d="M 39 50 C 23 55 25 72 36 70 C 41 70 45 59 49 50 Z" fill="rgba(255,255,255,0.25)" />
            <path d="M 61 50 C 77 45 75 28 64 30 C 59 30 55 41 51 50 Z" fill="rgba(255,255,255,0.25)" />

            <!-- Dynamic ARGB Blade Spinning Rotation Sweep -->
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.9s" repeatCount="indefinite" />
          </g>
        </g>
        
        <!-- Sinuous wind direction sweep indicators inside chamber -->
        <circle cx="50" cy="50" r="28" fill="none" stroke="#00f2fe" stroke-width="1.2" stroke-dasharray="10 35" opacity="0.75" style="filter: drop-shadow(0 0 3px #00f2fe);">
          <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="1.5s" repeatCount="indefinite" transform-origin="50 50" />
        </circle>
        
        <circle cx="50" cy="50" r="25" fill="none" stroke="#ec4899" stroke-width="0.8" stroke-dasharray="6 45" opacity="0.6" style="filter: drop-shadow(0 0 2px #ec4899);">
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.2s" repeatCount="indefinite" transform-origin="50 50" />
        </circle>
      </g>
    </svg>`;
  }

  function getMonitorIconSvg() {
    return `<svg width="130" height="100" viewBox="0 0 130 100" style="filter: drop-shadow(0 0 28px rgba(0, 242, 254, 0.85));">
      <defs>
        <!-- Intense Cyberpunk Ambilight Backlight Glow -->
        <radialGradient id="monitorAmbiGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.38" />
          <stop offset="60%" stop-color="#9b59b6" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Sleek Brushed Aluminum Stand -->
        <linearGradient id="heavyStand" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#64748b" />
          <stop offset="50%" stop-color="#334155" />
          <stop offset="100%" stop-color="#1e293b" />
        </linearGradient>
        <!-- Deep Space Cyber Screen Contrast -->
        <linearGradient id="cyberScreenContrast" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#020617" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <!-- Addressable RGB accent gradient for bezel -->
        <linearGradient id="argbMonitorBezel" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00f2fe">
            <animate attributeName="stop-color" values="#00f2fe;#ec4899;#a55eea;#00f2fe" dur="4s" repeatCount="indefinite" />
          </stop>
          <stop offset="100%" stop-color="#ec4899">
            <animate attributeName="stop-color" values="#ec4899;#a55eea;#00f2fe;#ec4899" dur="4s" repeatCount="indefinite" />
          </stop>
        </linearGradient>
      </defs>

      <!-- Background Ambient Backlight Glow -->
      <rect x="5" y="8" width="120" height="60" rx="30" fill="url(#monitorAmbiGlow)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </rect>

      <!-- Advanced Dual-Joint Ergonomic Base Stand -->
      <g>
        <!-- Stand Pillar Column -->
        <path d="M 65,56 L 55,84 L 75,84 Z" fill="url(#heavyStand)" stroke="#1e293b" stroke-width="1.2" />
        <path d="M 65,56 L 62,84 H 68 Z" fill="rgba(255,255,255,0.08)" />
        
        <!-- Angular CNC Machined Support Feet -->
        <path d="M 30,88 L 65,83 L 100,88 L 65,85 Z" fill="#0f172a" stroke="#00f2fe" stroke-width="1.8" style="filter: drop-shadow(0 0 6px rgba(0,242,254,0.6));" />
        <line x1="65" y1="83" x2="65" y2="88" stroke="#00f2fe" stroke-width="0.8" opacity="0.8" />
      </g>
      
      <!-- 1000R Super Ultrawide Curved Monitor Shell -->
      <g>
        <!-- Premium Steel Curved Bezel Case -->
        <path d="M 5,16 C 35,8 95,8 125,16 L 125,56 C 95,64 35,64 5,56 Z" fill="#1e293b" stroke="url(#argbMonitorBezel)" stroke-width="2.2" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.6));" />
        
        <!-- Active OLED Screen Substrate Matrix -->
        <path d="M 7,18 C 36,11 94,11 123,18 L 123,53 C 94,60 36,60 7,53 Z" fill="url(#cyberScreenContrast)" />

        <!-- Grid Matrix Alignment Markers (Holographic Overlay) -->
        <path d="M 7,34 C 36,29 94,29 123,34 M 7,40 C 36,35 94,35 123,40" fill="none" stroke="rgba(0, 242, 254, 0.08)" stroke-width="0.6" stroke-dasharray="2 4" />
        <line x1="35" y1="15" x2="35" y2="57" stroke="rgba(0, 242, 254, 0.05)" stroke-width="0.6" stroke-dasharray="2 4" />
        <line x1="95" y1="15" x2="95" y2="57" stroke="rgba(0, 242, 254, 0.05)" stroke-width="0.6" stroke-dasharray="2 4" />

        <!-- High-Performance Interactive Neon Wallpaper Waves -->
        <!-- Neon Cyan High-Speed Wave -->
        <path d="M 12,35 Q 32,15 48,35 T 84,35 T 118,35" fill="none" stroke="#00f2fe" stroke-width="2.2" stroke-linecap="round" opacity="0.9" style="filter: drop-shadow(0 0 4px #00f2fe);">
          <animate attributeName="d" values="
            M 12,35 Q 32,15 48,35 T 84,35 T 118,35; 
            M 12,35 Q 32,50 48,35 T 84,35 T 118,35; 
            M 12,35 Q 32,15 48,35 T 84,35 T 118,35" 
            dur="1.8s" repeatCount="indefinite" />
        </path>

        <!-- Hot Pink High-Frequency Wave -->
        <path d="M 12,35 Q 32,48 50,35 T 88,35 T 118,35" fill="none" stroke="#ec4899" stroke-width="1.5" stroke-linecap="round" opacity="0.7" style="filter: drop-shadow(0 0 3px #ec4899);">
          <animate attributeName="d" values="
            M 12,35 Q 32,48 50,35 T 88,35 T 118,35; 
            M 12,35 Q 32,8 50,35 T 88,35 T 118,35; 
            M 12,35 Q 32,48 50,35 T 88,35 T 118,35" 
            dur="2.4s" repeatCount="indefinite" />
        </path>

        <!-- Floating UI HUD Crosshair Core (Center Sight) -->
        <g transform="translate(65, 34)" opacity="0.8">
          <circle cx="0" cy="0" r="3" fill="none" stroke="#00f2fe" stroke-width="0.8" />
          <line x1="-5" y1="0" x2="-2" y2="0" stroke="#00f2fe" stroke-width="0.8" />
          <line x1="2" y1="0" x2="5" y2="0" stroke="#00f2fe" stroke-width="0.8" />
          <line x1="0" y1="-5" x2="0" y2="-2" stroke="#00f2fe" stroke-width="0.8" />
          <line x1="0" y1="2" x2="0" y2="5" stroke="#00f2fe" stroke-width="0.8" />
        </g>

        <!-- Multi-Channel Dynamic Equalizer Towers (Telemetry displays) -->
        <g fill="#10b981" opacity="0.9" style="filter: drop-shadow(0 0 2px #10b981);">
          <rect x="98" y="42" width="2.2" height="7" rx="0.6">
            <animate attributeName="height" values="7;2;7" dur="0.7s" repeatCount="indefinite" />
          </rect>
          <rect x="102" y="42" width="2.2" height="9" rx="0.6" fill="#00f2fe">
            <animate attributeName="height" values="3;10;3" dur="1s" repeatCount="indefinite" />
          </rect>
          <rect x="106" y="42" width="2.2" height="8" rx="0.6" fill="#ec4899">
            <animate attributeName="height" values="8;4;8" dur="0.5s" repeatCount="indefinite" />
          </rect>
          <rect x="110" y="42" width="2.2" height="6" rx="0.6">
            <animate attributeName="height" values="2;8;2" dur="0.9s" repeatCount="indefinite" />
          </rect>
        </g>

        <!-- Dynamic telemetry indicators (Left corner) -->
        <g opacity="0.7">
          <text x="14" y="24" font-family="monospace" font-size="4" font-weight="bold" fill="#00f2fe">
            240Hz
          </text>
          <text x="14" y="29" font-family="monospace" font-size="3" fill="#fff" opacity="0.8">
            OLED 32:9
          </text>
        </g>

        <!-- Active Breathing Status LED Center Bezel Indicator -->
        <circle cx="65" cy="59.5" r="1.5" fill="#00f2fe" style="filter: drop-shadow(0 0 3px #00f2fe);">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.2s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>`;
  }

  function getKeyboardIconSvg() {
    return `<svg width="130" height="80" viewBox="0 0 130 80" style="filter: drop-shadow(0 5px 15px rgba(0, 242, 254, 0.5));">
      <defs>
        <!-- Intense Cyber Glow -->
        <radialGradient id="kbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#00f2fe" stop-opacity="0.7"/>
          <stop offset="50%" stop-color="#a855f7" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
        
        <!-- White/Silver Aluminum Chassis -->
        <linearGradient id="kbChassis" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="50%" stop-color="#e2e8f0"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>

        <!-- Dynamic RGB Strip -->
        <linearGradient id="rgbStrip" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#00f2fe">
            <animate attributeName="stop-color" values="#00f2fe;#f43f5e;#a855f7;#00f2fe" dur="2s" repeatCount="indefinite"/>
          </stop>
          <stop offset="50%" stop-color="#f43f5e">
            <animate attributeName="stop-color" values="#f43f5e;#a855f7;#00f2fe;#f43f5e" dur="2s" repeatCount="indefinite"/>
          </stop>
          <stop offset="100%" stop-color="#a855f7">
            <animate attributeName="stop-color" values="#a855f7;#00f2fe;#f43f5e;#a855f7" dur="2s" repeatCount="indefinite"/>
          </stop>
        </linearGradient>

        <!-- White Alpha Keys -->
        <linearGradient id="keyBase" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#64748b"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
        <linearGradient id="keyTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#f1f5f9"/>
        </linearGradient>
        
        <!-- Neon Pink/Magenta Accent Keys -->
        <linearGradient id="accentKeyBase" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#be123c"/>
          <stop offset="100%" stop-color="#881337"/>
        </linearGradient>
        <linearGradient id="accentKeyTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f43f5e"/>
          <stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
        
        <!-- Cyan Modifiers -->
        <linearGradient id="modKeyBase" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0369a1"/>
          <stop offset="100%" stop-color="#075985"/>
        </linearGradient>
        <linearGradient id="modKeyTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      </defs>
      
      <style>
        .kb { fill: url(#keyBase); stroke: #334155; stroke-width: 0.4px; stroke-linejoin: round; }
        .kt { fill: url(#keyTop); stroke: #cbd5e1; stroke-width: 0.3px; stroke-linejoin: round; }
        .ab { fill: url(#accentKeyBase); stroke: #4c0519; stroke-width: 0.4px; stroke-linejoin: round; }
        .at { fill: url(#accentKeyTop); stroke: #fda4af; stroke-width: 0.3px; stroke-linejoin: round; }
        .mb { fill: url(#modKeyBase); stroke: #082f49; stroke-width: 0.4px; stroke-linejoin: round; }
        .mt { fill: url(#modKeyTop); stroke: #7dd3fc; stroke-width: 0.3px; stroke-linejoin: round; }
      </style>

      <!-- Ambient Glow -->
      <ellipse cx="65" cy="40" rx="58" ry="32" fill="url(#kbGlow)">
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
      </ellipse>

      <!-- Premium Cable/Coil in bright Cyan -->
      <path d="M 65 18 C 65 5 50 10 50 2 C 50 -6 80 -6 80 2" fill="none" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round" />
      <path d="M 65 18 C 65 5 50 10 50 2 C 50 -6 80 -6 80 2" fill="none" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round" />

      <!-- Keyboard Chassis -->
      <path d="M 12 18 L 118 18 C 122 18 124 20 124 24 L 122 62 C 122 66 118 68 114 68 L 16 68 C 12 68 8 66 8 62 L 6 24 C 6 20 8 18 12 18 Z" fill="url(#kbChassis)" stroke="#0ea5e9" stroke-width="1.5" style="filter: drop-shadow(0 0 5px rgba(14,165,233,0.5));" />
      
      <!-- Wrist Rest -->
      <path d="M 16 68 L 114 68 L 110 76 L 20 76 Z" fill="#94a3b8" stroke="#cbd5e1" stroke-width="1"/>

      <!-- RGB Edge Lighting under the case -->
      <path d="M 14 68 L 116 68" fill="none" stroke="url(#rgbStrip)" stroke-width="3" stroke-linecap="round" style="filter: drop-shadow(0 0 6px rgba(244,63,94,0.9));"/>

      <!-- Inner Tray -->
      <rect x="14" y="24" width="102" height="38" rx="2" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>

      <!-- 3D Keys -->
      <!-- Row 1 -->
      <g>
        <rect x="16" y="26" width="7" height="6" rx="1" class="ab"/><rect x="16.5" y="26" width="6" height="4.5" rx="1" class="at"/>
        
        <rect x="25" y="26" width="6" height="6" rx="1" class="kb"/><rect x="25.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="33" y="26" width="6" height="6" rx="1" class="kb"/><rect x="33.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="41" y="26" width="6" height="6" rx="1" class="kb"/><rect x="41.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="49" y="26" width="6" height="6" rx="1" class="kb"/><rect x="49.5" y="26" width="5" height="4.5" rx="1" class="kt"/>

        <rect x="59" y="26" width="6" height="6" rx="1" class="kb"/><rect x="59.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="67" y="26" width="6" height="6" rx="1" class="kb"/><rect x="67.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="75" y="26" width="6" height="6" rx="1" class="kb"/><rect x="75.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="83" y="26" width="6" height="6" rx="1" class="kb"/><rect x="83.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        
        <rect x="93" y="26" width="6" height="6" rx="1" class="kb"/><rect x="93.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="101" y="26" width="6" height="6" rx="1" class="kb"/><rect x="101.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="109" y="26" width="6" height="6" rx="1" class="kb"/><rect x="109.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
      </g>

      <!-- Row 2 -->
      <g transform="translate(0, 8)">
        <rect x="16" y="26" width="8" height="6" rx="1" class="mb"/><rect x="16.5" y="26" width="7" height="4.5" rx="1" class="mt"/>

        <rect x="26" y="26" width="6" height="6" rx="1" class="kb"/><rect x="26.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="34" y="26" width="6" height="6" rx="1" class="kb"/><rect x="34.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="42" y="26" width="6" height="6" rx="1" class="kb"/><rect x="42.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="50" y="26" width="6" height="6" rx="1" class="kb"/><rect x="50.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="58" y="26" width="6" height="6" rx="1" class="kb"/><rect x="58.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="66" y="26" width="6" height="6" rx="1" class="kb"/><rect x="66.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="74" y="26" width="6" height="6" rx="1" class="kb"/><rect x="74.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="82" y="26" width="6" height="6" rx="1" class="kb"/><rect x="82.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="90" y="26" width="6" height="6" rx="1" class="kb"/><rect x="90.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="98" y="26" width="6" height="6" rx="1" class="kb"/><rect x="98.5" y="26" width="5" height="4.5" rx="1" class="kt"/>

        <rect x="106" y="26" width="9" height="6" rx="1" class="mb"/><rect x="106.5" y="26" width="8" height="4.5" rx="1" class="mt"/>
      </g>

      <!-- Row 3 -->
      <g transform="translate(0, 16)">
        <rect x="16" y="26" width="10" height="6" rx="1" class="mb"/><rect x="16.5" y="26" width="9" height="4.5" rx="1" class="mt"/>

        <rect x="28" y="26" width="6" height="6" rx="1" class="kb"/><rect x="28.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="36" y="26" width="6" height="6" rx="1" class="kb"/><rect x="36.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="44" y="26" width="6" height="6" rx="1" class="kb"/><rect x="44.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="52" y="26" width="6" height="6" rx="1" class="kb"/><rect x="52.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="60" y="26" width="6" height="6" rx="1" class="kb"/><rect x="60.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="68" y="26" width="6" height="6" rx="1" class="kb"/><rect x="68.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="76" y="26" width="6" height="6" rx="1" class="kb"/><rect x="76.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="84" y="26" width="6" height="6" rx="1" class="kb"/><rect x="84.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="92" y="26" width="6" height="6" rx="1" class="kb"/><rect x="92.5" y="26" width="5" height="4.5" rx="1" class="kt"/>

        <rect x="100" y="26" width="15" height="6" rx="1" class="ab"/><rect x="100.5" y="26" width="14" height="4.5" rx="1" class="at"/>
      </g>

      <!-- Row 4 -->
      <g transform="translate(0, 24)">
        <rect x="16" y="26" width="14" height="6" rx="1" class="mb"/><rect x="16.5" y="26" width="13" height="4.5" rx="1" class="mt"/>

        <rect x="32" y="26" width="6" height="6" rx="1" class="kb"/><rect x="32.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="40" y="26" width="6" height="6" rx="1" class="kb"/><rect x="40.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="48" y="26" width="6" height="6" rx="1" class="kb"/><rect x="48.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="56" y="26" width="6" height="6" rx="1" class="kb"/><rect x="56.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="64" y="26" width="6" height="6" rx="1" class="kb"/><rect x="64.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="72" y="26" width="6" height="6" rx="1" class="kb"/><rect x="72.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="80" y="26" width="6" height="6" rx="1" class="kb"/><rect x="80.5" y="26" width="5" height="4.5" rx="1" class="kt"/>
        <rect x="88" y="26" width="6" height="6" rx="1" class="kb"/><rect x="88.5" y="26" width="5" height="4.5" rx="1" class="kt"/>

        <rect x="96" y="26" width="19" height="6" rx="1" class="mb"/><rect x="96.5" y="26" width="18" height="4.5" rx="1" class="mt"/>
      </g>

      <!-- Row 5 (Spacebar Row) -->
      <g transform="translate(0, 32)">
        <rect x="16" y="26" width="8" height="6" rx="1" class="ab"/><rect x="16.5" y="26" width="7" height="4.5" rx="1" class="at"/>
        <rect x="26" y="26" width="8" height="6" rx="1" class="mb"/><rect x="26.5" y="26" width="7" height="4.5" rx="1" class="mt"/>
        <rect x="36" y="26" width="8" height="6" rx="1" class="mb"/><rect x="36.5" y="26" width="7" height="4.5" rx="1" class="mt"/>
        
        <!-- Bright RGB Spacebar -->
        <rect x="46" y="26" width="38" height="6" rx="1" class="mb"/>
        <rect x="46.5" y="26" width="37" height="4.5" rx="1" class="mt" stroke="url(#rgbStrip)" stroke-width="0.8px"/>
        
        <rect x="86" y="26" width="8" height="6" rx="1" class="mb"/><rect x="86.5" y="26" width="7" height="4.5" rx="1" class="mt"/>
        <rect x="96" y="26" width="8" height="6" rx="1" class="mb"/><rect x="96.5" y="26" width="7" height="4.5" rx="1" class="mt"/>
        <rect x="106" y="26" width="9" height="6" rx="1" class="ab"/><rect x="106.5" y="26" width="8" height="4.5" rx="1" class="at"/>
      </g>
    </svg>`;
  }

  function getMouseIconSvg() {
    return `<svg width="80" height="110" viewBox="0 0 80 110" style="filter: drop-shadow(0 0 25px rgba(241, 196, 15, 0.8));">
      <defs>
        <!-- Background glow -->
        <radialGradient id="mouseAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f1c40f" stop-opacity="0.35" />
          <stop offset="70%" stop-color="#e67e22" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
        <!-- Dark shell gradient -->
        <linearGradient id="mouseShell" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2d3748" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <!-- RGB neon tracks -->
        <linearGradient id="neonTrack" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#f1c40f" />
          <stop offset="100%" stop-color="#e67e22" />
        </linearGradient>
      </defs>

      <!-- Ambient Underglow -->
      <circle cx="40" cy="55" r="40" fill="url(#mouseAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Ultra-Premium Ergonomic Gaming Mouse Shell -->
      <g>
        <!-- Left Wing Thumb Rest Extension -->
        <path d="M 12 65 Q 10 75 14 85 L 24 92 Z" fill="#1a202c" stroke="#f1c40f" stroke-width="1.2" opacity="0.9" />
        <!-- Right Wing Flare -->
        <path d="M 68 65 Q 70 75 66 85 L 56 92 Z" fill="#1a202c" stroke="#f1c40f" stroke-width="1.2" opacity="0.9" />
        
        <!-- Main Mouse Chassis Base -->
        <rect x="18" y="15" width="44" height="80" rx="22" fill="url(#mouseShell)" stroke="url(#neonTrack)" stroke-width="2.2" />

        <!-- Left & Right Split-Trigger Clickers -->
        <!-- Left click trigger -->
        <path d="M 19 36 L 19 19 C 24 16 32 15 39 15 L 39 48 Q 28 48 19 36" fill="#1a202c" stroke="#f1c40f" stroke-width="0.8" />
        <!-- Right click trigger -->
        <path d="M 61 36 L 61 19 C 56 16 48 15 41 15 L 41 48 Q 52 48 61 36" fill="#1a202c" stroke="#f1c40f" stroke-width="0.8" />

        <!-- Center Tech Divider Path -->
        <line x1="40" y1="15" x2="40" y2="48" stroke="#f1c40f" stroke-width="1" opacity="0.8" />
        
        <!-- Dynamic Glowing Side Strips (Light bars) -->
        <path d="M 17 52 Q 22 75 24 88" fill="none" stroke="#f1c40f" stroke-width="1.8" style="filter: drop-shadow(0 0 5px #f1c40f);">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite" />
        </path>
        <path d="M 63 52 Q 58 75 56 88" fill="none" stroke="#f1c40f" stroke-width="1.8" style="filter: drop-shadow(0 0 5px #f1c40f);">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.8s" repeatCount="indefinite" />
        </path>

        <!-- Glowing Knurled Metallic Scroll Wheel -->
        <g>
          <rect x="37" y="22" width="6" height="15" rx="3" fill="#0f172a" stroke="#f1c40f" stroke-width="1.2" />
          <rect x="39" y="24" width="2" height="11" fill="#fff" style="filter: drop-shadow(0 0 6px #f1c40f);">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="1.2s" repeatCount="indefinite" />
          </rect>
        </g>

        <!-- Honeycomb breathing thermal mesh on palm rest -->
        <g opacity="0.25">
          <polygon points="36,65 40,62 44,65 44,70 40,73 36,70" fill="#f1c40f" />
          <polygon points="30,72 34,69 38,72 38,77 34,80 30,77" fill="#f1c40f" />
          <polygon points="42,72 46,69 50,72 50,77 46,80 42,77" fill="#f1c40f" />
        </g>
        
        <!-- Cybernetic Winged Brand Logo (Pulsating) -->
        <polygon points="40,76 47,84 33,84" fill="url(#neonTrack)" style="filter: drop-shadow(0 0 6px #f1c40f);">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="scale" values="0.9;1.15;0.9" dur="2s" repeatCount="indefinite" transform-origin="40 80" />
        </polygon>
      </g>
    </svg>`;
  }

  function getPeripheralIconSvg() {
    return `<svg width="100" height="100" viewBox="0 0 100 100" style="filter: drop-shadow(0 0 25px rgba(155, 89, 182, 0.75));">
      <defs>
        <linearGradient id="periGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#9b59b6" />
          <stop offset="100%" stop-color="#3498db" />
        </linearGradient>
        <radialGradient id="periAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#9b59b6" stop-opacity="0.3" />
          <stop offset="80%" stop-color="#0f172a" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Background Pulse Aura -->
      <circle cx="50" cy="50" r="45" fill="url(#periAura)">
        <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
      </circle>

      <!-- Rotating Outer HUD Track -->
      <circle cx="50" cy="50" r="38" fill="none" stroke="#9b59b6" stroke-width="1.2" stroke-dasharray="8 6" opacity="0.5">
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="8s" repeatCount="indefinite" transform-origin="50 50" />
      </circle>
      <circle cx="50" cy="50" r="32" fill="none" stroke="#3498db" stroke-width="1.2" stroke-dasharray="4 8" opacity="0.5">
        <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="10s" repeatCount="indefinite" transform-origin="50 50" />
      </circle>

      <!-- Holographic Sci-Fi Core Hexagon -->
      <g>
        <polygon points="50,22 74,36 74,64 50,78 26,64 26,36" fill="url(#periGrad)" stroke="#fff" stroke-width="1.8">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="3s" repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,-6; 0,0" dur="2s" repeatCount="indefinite" />
        </polygon>
        <circle cx="50" cy="50" r="4" fill="#fff">
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,-6; 0,0" dur="2s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>`;
  }

  // --- Password Reset Handler from Settings ---
  window.handleSettingChangePassword = function (event) {
    if (event) event.preventDefault();
    const usernameInput = document.getElementById("setting-pwd-username").value.trim();
    const newPwd = document.getElementById("setting-pwd-new").value.trim();

    if (!usernameInput || !newPwd) {
      alert("⚠️ Mangyaring ilagay ang Username/ID at ang iyong New Password.");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users") || "{}");
    let foundEmail = null;
    const lowerInput = usernameInput.toLowerCase();

    for (const email in users) {
      const u = users[email];
      const uPrefix = email.split("@")[0].toLowerCase();

      if (email.toLowerCase() === lowerInput) {
        foundEmail = email;
        break;
      }
      if (uPrefix === lowerInput) {
        foundEmail = email;
        break;
      }
      if (u.name && u.name.toLowerCase() === lowerInput) {
        foundEmail = email;
        break;
      }
      if (u.publicId && String(u.publicId) === lowerInput.replace("#", "")) {
        foundEmail = email;
        break;
      }
    }

    // Fallback: Check if it's the current user's active session public ID
    if (!foundEmail) {
      const currentPublicId = localStorage.getItem("userPublicId");
      const currentUser = localStorage.getItem("currentUser");
      if (currentPublicId && String(currentPublicId) === lowerInput.replace("#", "")) {
        for (const email in users) {
          if (users[email].name === currentUser) {
            foundEmail = email;
            break;
          }
        }
      }
    }

    // Check if it's Admin Richard
    if (!foundEmail && (lowerInput === "richard" || lowerInput === "admin richard")) {
      localStorage.setItem("admin_password", newPwd);
      alert("🔒 Admin Richard password updated successfully! Bagong password ay maaari nang gamitin sa login.");
      const form = document.getElementById("setting-change-password-form");
      if (form) form.reset();
      return;
    }

    if (foundEmail) {
      users[foundEmail].password = newPwd;
      localStorage.setItem("users", JSON.stringify(users));
      alert(`🔒 Password for account "${users[foundEmail].name}" updated successfully! Maaari mo na itong gamitin sa pag-login.`);
      const form = document.getElementById("setting-change-password-form");
      if (form) form.reset();
    } else {
      alert("❌ Account not found! Pakisigurado na tama ang Username, Email, o Seller ID.");
    }
  };



});

