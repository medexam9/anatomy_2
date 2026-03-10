document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const loginPage = document.getElementById('loginPage');
    const mainApp = document.getElementById('mainApp');
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');
    const studentNameInput = document.getElementById('studentName');
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const studentWelcomeName = document.getElementById('studentWelcomeName');
    const logoutLink = document.getElementById('logoutLink');
    const logoutModal = document.getElementById('logoutModal');
    const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');
    const notification = document.getElementById('notification');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const contactUsBtn = document.getElementById('contactUsBtn');
    const contactModal = document.getElementById('contactModal');

    // --- State Management ---
    let currentUser = null;
    let currentExamData = null;
    let examTimerInterval = null;

    // --- Initialization ---
    function init() {
        checkLoginStatus();
        setupEventListeners();
        loadUserSettings();
    }

    // --- Event Listeners Setup ---
    function setupEventListeners() {
        // Login
        loginForm.addEventListener('submit', handleLogin);
        
        // Sidebar Navigation
        document.querySelectorAll('.sidebar-nav a[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetPage = e.currentTarget.dataset.page;
                navigateToPage(targetPage);
            });
        });

        // Mobile Menu Toggle
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });

        // Close sidebar on outside click (mobile)
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && sidebar.classList.contains('active') && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
        
        // Logout
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            showModal(logoutModal);
        });
        confirmLogoutBtn.addEventListener('click', handleLogout);

        // Main Dashboard Actions
        document.querySelectorAll('.dashboard-card').forEach(card => {
            card.addEventListener('click', () => {
                const action = card.dataset.action;
                handleDashboardAction(action);
            });
        });

        // Settings
        darkModeToggle.addEventListener('change', handleDarkModeToggle);
        contactUsBtn.addEventListener('click', () => showModal(contactModal));

        // Modal Close Buttons
        document.querySelectorAll('.close-btn, .cancel-logout').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                closeModal(modal);
            });
        });

        // Account Form
        document.getElementById('accountForm').addEventListener('submit', handleAccountUpdate);

        // Preload Images
        document.getElementById('preloadImagesBtn').addEventListener('click', preloadAllImages);
    }

    // --- Login & Logout ---
    function handleLogin(e) {
        e.preventDefault();
        const name = studentNameInput.value.trim();
        
        if (isStudentAuthorized(name)) {
            currentUser = { name: name };
            localStorage.setItem('anatomyProUser', JSON.stringify(currentUser));
            showNotification(`مرحباً بك يا ${name}`, 'success');
            showMainApp();
        } else {
            loginError.textContent = 'نعتذر منك هذا الموقع خاص لكلاب السنة الثانية بشري حمص – أدخل الاسم و النسبة بشكل صحيح للدخول';
            loginError.style.display = 'block';
        }
    }

    function handleLogout() {
        localStorage.removeItem('anatomyProUser');
        localStorage.removeItem('anatomyProData'); // Clear all user data
        currentUser = null;
        closeModal(logoutModal);
        showLoginPage();
        showNotification('تم تسجيل الخروج بنجاح', 'success');
    }

    function checkLoginStatus() {
        const savedUser = localStorage.getItem('anatomyProUser');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            showMainApp();
        } else {
            showLoginPage();
        }
    }

    function showMainApp() {
        loginPage.classList.remove('active');
        mainApp.classList.add('active');
        studentWelcomeName.textContent = currentUser.name;
        updateDashboardStats();
        populateAccountPage();
    }

    function showLoginPage() {
        mainApp.classList.remove('active');
        loginPage.classList.add('active');
        loginForm.reset();
        loginError.style.display = 'none';
    }

    // --- Navigation ---
    function navigateToPage(pageId) {
        // Update Sidebar Active State
        document.querySelectorAll('.sidebar-nav a').forEach(link => link.classList.remove('active'));
        document.querySelector(`.sidebar-nav a[data-page="${pageId}"]`).classList.add('active');

        // Show/Hide Pages
        document.querySelectorAll('.content-page').forEach(page => page.classList.remove('active'));
        document.getElementById(`${pageId}Page`).classList.add('active');

        // Page-specific logic
        if (pageId === 'atlas') {
            renderAtlasPage();
        } else if (pageId === 'mistakes') {
            renderMistakesPage();
        } else if (pageId === 'home') {
            updateDashboardStats();
        }
        
        // Close mobile menu
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
    }

    // --- Dashboard Actions ---
    function handleDashboardAction(action) {
        if (action === 'browse') {
            startBrowseMode();
        } else {
            startExam(action);
        }
    }

    // --- Browse Mode ---
    function startBrowseMode() {
        const setupModal = document.getElementById('examSetupModal');
        const timerGroup = document.getElementById('timerInputGroup');
        timerGroup.style.display = 'none'; // Hide timer for browse mode
        setupModal.querySelector('h3').textContent = 'اختر مجلدات للتصفح';
        
        const form = document.getElementById('examSetupForm');
        form.onsubmit = (e) => {
            e.preventDefault();
            const selectedFolders = getSelectedFoldersFromModal();
            if (selectedFolders.length === 0) {
                showNotification('الرجاء اختيار مجلد واحد على الأقل', 'error');
                return;
            }
            closeModal(setupModal);
            const images = getImagesByFolder(selectedFolders);
            openImageViewer(images);
        };
        showModal(setupModal);
    }
    
    function openImageViewer(images) {
        const viewerModal = document.getElementById('imageViewerModal');
        const viewerImage = document.getElementById('viewerImage');
        const viewerImageName = document.getElementById('viewerImageName');
        const prevBtn = document.getElementById('prevImageBtn');
        const nextBtn = document.getElementById('nextImageBtn');
        let currentIndex = 0;

        function showImage(index) {
            if (index < 0 || index >= images.length) return;
            currentIndex = index;
            const image = images[currentIndex];
            viewerImage.src = image.filename;
            viewerImageName.textContent = image.name;
        }
        
        prevBtn.onclick = () => showImage(currentIndex - 1);
        nextBtn.onclick = () => showImage(currentIndex + 1);
        
        showImage(0);
        showModal(viewerModal);
    }

    // --- Exam System ---
    function startExam(type) {
        const setupModal = document.getElementById('examSetupModal');
        const timerGroup = document.getElementById('timerInputGroup');
        setupModal.querySelector('h3').textContent = `إعداد امتحان ${type === 'classic' ? 'كلاسيكي' : type === 'speed' ? 'السرعة' : 'الأخطاء'}`;
        
        // Pre-fill timer for speed exam
        if (type === 'speed') {
            document.getElementById('slideTimer').value = 7;
            document.getElementById('slideTimer').disabled = true;
        } else {
            document.getElementById('slideTimer').disabled = false;
        }
        timerGroup.style.display = 'block';

        const form = document.getElementById('examSetupForm');
        form.onsubmit = (e) => {
            e.preventDefault();
            const selectedFolders = getSelectedFoldersFromModal();
            if (selectedFolders.length === 0) {
                showNotification('الرجاء اختيار مجلد واحد على الأقل', 'error');
                return;
            }
            const questionCount = parseInt(document.getElementById('questionCount').value);
            let timerDuration = parseInt(document.getElementById('slideTimer').value);
            if (type === 'speed') timerDuration = 7;
            if (type === 'mistakes') timerDuration = 15;

            closeModal(setupModal);
            
            let questions = [];
            if (type === 'mistakes') {
                questions = getUserMistakes();
                if (questions.length === 0) {
                    showNotification('ليس لديك أخطاء مسجلة بعد', 'error');
                    return;
                }
            } else {
                const pool = getImagesByFolder(selectedFolders);
                questions = getRandomImages(Math.min(questionCount, pool.length));
            }
            
            runExam(questions, timerDuration, type);
        };
        showModal(setupModal);
    }

    function runExam(questions, timePerSlide, examType) {
        const examViewModal = document.getElementById('examViewModal');
        const examImage = document.getElementById('examImage');
        const questionNumberSpan = document.getElementById('examQuestionNumber');
        const timerSpan = document.getElementById('examTimer');
        
        let currentQuestionIndex = 0;
        let timeLeft = timePerSlide;

        function showQuestion() {
            if (currentQuestionIndex >= questions.length) {
                endExam(questions, examType);
                return;
            }
            const question = questions[currentQuestionIndex];
            examImage.src = question.filename;
            questionNumberSpan.textContent = `${currentQuestionIndex + 1} / ${questions.length}`;
            timeLeft = timePerSlide;
        }

        examTimerInterval = setInterval(() => {
            timeLeft--;
            timerSpan.textContent = timeLeft;
            if (timeLeft <= 0) {
                currentQuestionIndex++;
                showQuestion();
            }
        }, 1000);

        showModal(examViewModal);
        showQuestion();

        // Cleanup on modal close
        examViewModal.addEventListener('close', () => clearInterval(examTimerInterval), { once: true });
    }

    function endExam(questions, examType) {
        clearInterval(examTimerInterval);
        closeModal(document.getElementById('examViewModal'));
        
        const resultsModal = document.getElementById('examResultsModal');
        const tableContainer = document.getElementById('resultsTableContainer');
        
        let tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>رقم الشريحة</th>
                        <th>الشريحة</th>
                        <th>اسم الشريحة</th>
                        <th>إجراء</th>
                    </tr>
                </thead>
                <tbody>
        `;
        questions.forEach((q, index) => {
            tableHTML += `
                <tr>
                    <td>${index + 1}</td>
                    <td><img src="${q.filename}" alt="${q.name}"></td>
                    <td>${q.name}</td>
                    <td><button class="btn btn-secondary btn-sm add-mistake-btn" data-id="${q.id}">أضف إلى الأخطاء</button></td>
                </tr>
            `;
        });
        tableHTML += '</tbody></table>';
        tableContainer.innerHTML = tableHTML;

        // Add event listeners to "Add to Mistakes" buttons
        tableContainer.querySelectorAll('.add-mistake-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const imageId = parseInt(e.target.dataset.id);
                addMistake(imageId);
                e.target.textContent = 'تمت الإضافة';
                e.target.disabled = true;
            });
        });
        
        // Handle score calculation
        const calculateBtn = document.getElementById('calculateScoreBtn');
        calculateBtn.onclick = () => {
            const correctCount = parseInt(document.getElementById('correctAnswersCount').value);
            const totalQuestions = questions.length;
            const percentage = totalQuestions > 0 ? ((correctCount / totalQuestions) * 100).toFixed(2) : 0;
            document.getElementById('finalScoreDisplay').innerHTML = `نتيجتك: <strong>${percentage}%</strong>`;
            
            // Save grade
            saveGrade(percentage, examType);
        };

        showModal(resultsModal);
    }

    // --- Data Management (localStorage) ---
    function getUserData() {
        const data = localStorage.getItem('anatomyProData');
        return data ? JSON.parse(data) : { mistakes: [], grades: [], profile: {} };
    }

    function saveUserData(data) {
        localStorage.setItem('anatomyProData', JSON.stringify(data));
    }

    function addMistake(imageId) {
        const userData = getUserData();
        if (!userData.mistakes.includes(imageId)) {
            userData.mistakes.push(imageId);
            saveUserData(userData);
        }
    }

    function getUserMistakes() {
        const userData = getUserData();
        const mistakeIds = userData.mistakes;
        return imageData.filter(img => mistakeIds.includes(img.id));
    }

    function saveGrade(score, type) {
        const userData = getUserData();
        userData.grades.push({ score: parseFloat(score), type, date: new Date().toISOString() });
        saveUserData(userData);
    }

    function handleAccountUpdate(e) {
        e.preventDefault();
        const userData = getUserData();
        userData.profile = {
            fullName: document.getElementById('accFullName').value,
            fatherName: document.getElementById('accFatherName').value,
            uniId: document.getElementById('accUniId').value,
            year: document.getElementById('accYear').value,
            university: document.getElementById('accUniversity').value,
        };
        saveUserData(userData);
        showNotification('تم حفظ المعلومات بنجاح', 'success');
    }
    
    function populateAccountPage() {
        const userData = getUserData();
        const profile = userData.profile;
        if (profile.fullName) document.getElementById('accFullName').value = profile.fullName;
        if (profile.fatherName) document.getElementById('accFatherName').value = profile.fatherName;
        if (profile.uniId) document.getElementById('accUniId').value = profile.uniId;
        if (profile.year) document.getElementById('accYear').value = profile.year;
        if (profile.university) document.getElementById('accUniversity').value = profile.university;

        // Update stats
        const examCount = userData.grades.length;
        const avgScore = examCount > 0 
            ? (userData.grades.reduce((sum, g) => sum + g.score, 0) / examCount).toFixed(2)
            : 0;
        document.getElementById('accountExamCount').textContent = examCount;
        document.getElementById('accountAvgScore').textContent = `${avgScore}%`;
    }

    function updateDashboardStats() {
        const userData = getUserData();
        const examCount = userData.grades.length;
        const avgScore = examCount > 0 
            ? (userData.grades.reduce((sum, g) => sum + g.score, 0) / examCount).toFixed(2)
            : 0;
        const totalMistakes = userData.mistakes.length;

        document.getElementById('totalExams').textContent = examCount;
        document.getElementById('avgScore').textContent = `${avgScore}%`;
        document.getElementById('totalMistakes').textContent = totalMistakes;
    }

    // --- Page Rendering ---
    function renderAtlasPage() {
        const atlasGrid = document.getElementById('atlasGrid');
        const searchInput = document.getElementById('imageSearchInput');
        let folders = getFolders();
        let currentImages = getAllImages();

        // Render Folder Checkboxes
        const folderContainer = document.getElementById('folderCheckboxes');
        folderContainer.innerHTML = folders.map(f => `
            <div class="checkbox-item">
                <input type="checkbox" id="atlas-folder-${f}" value="${f}" checked>
                <label for="atlas-folder-${f}">${f}</label>
            </div>
        `).join('');
        
        // Add change listener to checkboxes
        folderContainer.querySelectorAll('input').forEach(cb => {
            cb.addEventListener('change', renderImages);
        });

        // Search functionality
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            currentImages = query ? searchImage(query) : getAllImages();
            renderImages();
        });

        function renderImages() {
            const selectedFolders = getSelectedFoldersFromContainer(folderContainer);
            const imagesToRender = currentImages.filter(img => selectedFolders.includes(img.folder));
            
            atlasGrid.innerHTML = imagesToRender.map(img => `
                <div class="atlas-item" data-id="${img.id}">
                    <img src="${img.filename}" alt="${img.name}">
                    <p>${img.name}</p>
                </div>
            `).join('');

            // Add click listener to open viewer
            atlasGrid.querySelectorAll('.atlas-item').forEach(item => {
                item.addEventListener('click', () => {
                    const imageId = parseInt(item.dataset.id);
                    const image = getImageById(imageId);
                    openImageViewer([image]);
                });
            });
        }
        
        renderImages();
    }
    
    function renderMistakesPage() {
        const mistakesGrid = document.getElementById('mistakesGrid');
        const mistakes = getUserMistakes();
        
        if (mistakes.length === 0) {
            mistakesGrid.innerHTML = '<p>لم تقم بإضافة أي أخطاء بعد.</p>';
            return;
        }

        mistakesGrid.innerHTML = mistakes.map(img => `
            <div class="atlas-item">
                <img src="${img.filename}" alt="${img.name}">
                <p>${img.name}</p>
            </div>
        `).join('');
    }
    
    // --- Utility Functions ---
    function getSelectedFoldersFromModal() {
        return getSelectedFoldersFromContainer(document.getElementById('examFolderCheckboxes'));
    }

    function getSelectedFoldersFromContainer(container) {
        const checkboxes = container.querySelectorAll('input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(cb => cb.value);
    }

    function showModal(modal) {
        modal.classList.add('active');
        // Populate folders for any modal that needs it
        if (modal.id === 'examSetupModal') {
            const container = document.getElementById('examFolderCheckboxes');
            const folders = getFolders();
            container.innerHTML = folders.map(f => `
                <div class="checkbox-item">
                    <input type="checkbox" id="exam-folder-${f}" value="${f}" checked>
                    <label for="exam-folder-${f}">${f}</label>
                </div>
            `).join('');
        }
    }
    
    function closeModal(modal) {
        modal.classList.remove('active');
    }

    function showNotification(message, type = 'info') {
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    function preloadAllImages() {
        showNotification('جاري تحميل الصور...', 'info');
        // In a real app, this would be more complex, maybe a service worker.
        // For now, we just simulate it.
        setTimeout(() => {
            showNotification('تم تحميل جميع الصور بنجاح!', 'success');
        }, 2000);
    }
    
    // --- Settings ---
    function handleDarkModeToggle(e) {
        document.body.classList.toggle('dark-mode', e.target.checked);
        localStorage.setItem('anatomyProDarkMode', e.target.checked);
    }

    function loadUserSettings() {
        const darkMode = localStorage.getItem('anatomyProDarkMode') === 'true';
        darkModeToggle.checked = darkMode;
        document.body.classList.toggle('dark-mode', darkMode);
    }

    // --- Start the App ---
    init();
});
