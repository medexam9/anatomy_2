document.addEventListener('DOMContentLoaded', function() {
    // عناصر DOM
    const loginPage = document.getElementById('loginPage');
    const mainApp = document.getElementById('mainApp');
    const loginBtn = document.getElementById('loginBtn');
    const studentNameInput = document.getElementById('studentName');
    const loginError = document.getElementById('loginError');
    const sidebar = document.getElementById('sidebar');
    const menuToggle = document.querySelector('.menu-toggle');
    const contentPages = document.querySelectorAll('.content-page');
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    const darkModeToggle = document.getElementById('darkModeToggle');
    const logoutModal = document.getElementById('logoutModal');
    const contactModal = document.getElementById('contactModal');
    const contactBtn = document.getElementById('contactBtn');
    const examModal = document.getElementById('examModal');
    const imageModal = document.getElementById('imageModal');
    const modalCloseButtons = document.querySelectorAll('.modal .close');
    const actionCards = document.querySelectorAll('.action-card');
    
    // متغيرات التطبيق
    let currentStudent = null;
    let currentExam = null;
    let currentImages = [];
    let currentImageIndex = 0;
    let examTimer = null;
    let errors = [];
    
    // تهيئة التطبيق
    function initApp() {
        // تحقق من وجود بيانات محفوظة
        const savedStudent = localStorage.getItem('currentStudent');
        if (savedStudent) {
            currentStudent = JSON.parse(savedStudent);
            showMainApp();
        }
        
        // تحقق من تفضيلات المستخدم
        const darkMode = localStorage.getItem('darkMode') === 'true';
        if (darkMode) {
            document.body.classList.add('dark-mode');
            darkModeToggle.checked = true;
        }
        
        // تحديث الإحصائيات
        updateStats();
    }
    
    // عرض التطبيق الرئيسي
    function showMainApp() {
        loginPage.classList.remove('active');
        mainApp.classList.add('active');
        
        // تحديث اسم الطالب في الواجهة
        document.getElementById('studentNameDisplay').textContent = currentStudent.name;
        document.getElementById('welcomeStudentName').textContent = currentStudent.name;
        
        // تحديث بيانات حساب الطالب
        updateAccountPage();
    }
    
    // تسجيل الدخول
    loginBtn.addEventListener('click', function() {
        const studentName = studentNameInput.value.trim();
        
        if (!studentName) {
            showNotification('الرجاء إدخال اسمك', 'error');
            return;
        }
        
        // التحقق من وجود الطالب في قاعدة البيانات
        if (isStudentAuthorized(studentName)) {
            currentStudent = {
                name: studentName,
                exams: [],
                errors: []
            };
            
            // حفظ بيانات الطالب
            localStorage.setItem('currentStudent', JSON.stringify(currentStudent));
            
            showMainApp();
            showNotification(`مرحباً بك يا ${studentName}`);
        } else {
            loginError.textContent = 'نعتذر منك هذا الموقع خاص لكلاب السنة الثانية بشري حمص – أدخل الاسم والنسبة بشكل صحيح للدخول';
            showNotification('اسم الطالب غير موجود في قاعدة البيانات', 'error');
        }
    });
    
    // القائمة الجانبية
    menuToggle.addEventListener('click', function() {
        sidebar.classList.toggle('active');
    });
    
    // التنقل بين الصفحات
    sidebarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetPage = this.getAttribute('data-page');
            
            if (targetPage === 'logout') {
                logoutModal.classList.add('active');
                return;
            }
            
            // إزالة الكلاس النشط من جميع الروابط والصفحات
            sidebarLinks.forEach(l => l.classList.remove('active'));
            contentPages.forEach(p => p.classList.remove('active'));
            
            // إضافة الكلاس النشط للرابط والصفحة المستهدفة
            this.classList.add('active');
            document.getElementById(`${targetPage}Page`).classList.add('active');
            
            // إغلاق القائمة الجانبية في الموبايل
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }
            
            // تحديث الصفحة حسب النوع
            if (targetPage === 'atlas') {
                loadFolders();
            } else if (targetPage === 'errors') {
                loadErrors();
            }
        });
    });
    
    // بطاقات الإجراءات في الصفحة الرئيسية
    actionCards.forEach(card => {
        card.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            
            if (action === 'browse') {
                showImageBrowser();
            } else if (action === 'classic-exam') {
                showExamModal('classic');
            } else if (action === 'speed-exam') {
                showExamModal('speed');
            } else if (action === 'error-exam') {
                showErrorExam();
            }
        });
    });
    
    // عرض نافذة الامتحان
    function showExamModal(type) {
        currentExam = { type: type };
        examModal.classList.add('active');
        
        // تحديث عنوان النافذة
        const examTitle = document.getElementById('examTitle');
        if (type === 'classic') {
            examTitle.textContent = 'الامتحان الكلاسيكي';
        } else if (type === 'speed') {
            examTitle.textContent = 'امتحان السرعة';
            document.getElementById('timePerSlideGroup').style.display = 'none';
            document.getElementById('timePerSlide').value = 7;
        }
        
        // تحميل المجلدات
        loadFolderCheckboxes();
    }
    
    // تحميل مربعات اختيار المجلدات
    function loadFolderCheckboxes() {
        const container = document.getElementById('folderCheckboxes');
        container.innerHTML = '';
        
        const folders = getFolders();
        folders.forEach(folder => {
            const checkboxItem = document.createElement('div');
            checkboxItem.className = 'checkbox-item';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `folder-${folder}`;
            checkbox.value = folder;
            
            const label = document.createElement('label');
            label.htmlFor = `folder-${folder}`;
            label.textContent = folder;
            
            checkboxItem.appendChild(checkbox);
            checkboxItem.appendChild(label);
            container.appendChild(checkboxItem);
        });
    }
    
    // بدء الامتحان
    document.getElementById('startExamBtn').addEventListener('click', function() {
        const selectedFolders = [];
        const checkboxes = document.querySelectorAll('#folderCheckboxes input:checked');
        
        checkboxes.forEach(checkbox => {
            selectedFolders.push(checkbox.value);
        });
        
        if (selectedFolders.length === 0) {
            showNotification('الرجاء اختيار مجلد واحد على الأقل', 'error');
            return;
        }
        
        const questionCount = parseInt(document.getElementById('questionCount').value);
        const timePerSlide = parseInt(document.getElementById('timePerSlide').value);
        
        if (questionCount < 1) {
            showNotification('الرجاء إدخال عدد أسئلة صحيح', 'error');
            return;
        }
        
        // جمع الصور من المجلدات المحددة
        currentImages = [];
        selectedFolders.forEach(folder => {
            const images = getImagesByFolder(folder);
            currentImages = currentImages.concat(images);
        });
        
        // اختيار صور عشوائية
        currentImages = getRandomImages(currentImages, questionCount);
        
        // بدء الامتحان
        startExam(timePerSlide);
    });
    
    // بدء الامتحان
    function startExam(timePerSlide) {
        // إخفاء إعدادات الامتحان وعرض محتوى الامتحان
        document.getElementById('examSettings').classList.add('hidden');
        document.getElementById('examContent').classList.remove('hidden');
        
        // تحديث العداد
        document.getElementById('currentQuestion').textContent = '1';
        document.getElementById('totalQuestions').textContent = currentImages.length;
        
        // عرض الصورة الأولى
        showExamImage(0);
        
        // بدء المؤقت
        startTimer(timePerSlide);
        
        currentImageIndex = 0;
    }
    
    // عرض صورة الامتحان
    function showExamImage(index) {
        if (index < 0 || index >= currentImages.length) return;
        
        const image = currentImages[index];
        document.getElementById('examImage').src = `images/${image.file}`;
        
        // تحديث الأزرار
        document.getElementById('prevQuestionBtn').disabled = index === 0;
        document.getElementById('nextQuestionBtn').disabled = index === currentImages.length - 1;
        
        // تحديث العداد
        document.getElementById('currentQuestion').textContent = index + 1;
    }
    
    // بدء المؤقت
    function startTimer(seconds) {
        clearInterval(examTimer);
        let remainingSeconds = seconds;
        
        document.getElementById('examTimer').textContent = remainingSeconds;
        
        examTimer = setInterval(() => {
            remainingSeconds--;
            document.getElementById('examTimer').textContent = remainingSeconds;
            
            if (remainingSeconds <= 0) {
                clearInterval(examTimer);
                nextQuestion();
            }
        }, 1000);
    }
    
    // الانتقال للسؤال التالي
    function nextQuestion() {
        currentImageIndex++;
        
        if (currentImageIndex >= currentImages.length) {
            // انتهاء الامتحان
            endExam();
        } else {
            showExamImage(currentImageIndex);
            
            // إعادة بدء المؤقت
            const timePerSlide = parseInt(document.getElementById('timePerSlide').value);
            startTimer(timePerSlide);
        }
    }
    
    // الانتقال للسؤال السابق
    document.getElementById('prevQuestionBtn').addEventListener('click', function() {
        if (currentImageIndex > 0) {
            currentImageIndex--;
            showExamImage(currentImageIndex);
            clearInterval(examTimer);
            
            // إعادة بدء المؤقت
            const timePerSlide = parseInt(document.getElementById('timePerSlide').value);
            startTimer(timePerSlide);
        }
    });
    
    // الانتقال للسؤال التالي
    document.getElementById('nextQuestionBtn').addEventListener('click', function() {
        clearInterval(examTimer);
        nextQuestion();
    });
    
    // انتهاء الامتحان
    function endExam() {
        clearInterval(examTimer);
        
        // إخفاء محتوى الامتحان وعرض النتائج
        document.getElementById('examContent').classList.add('hidden');
        document.getElementById('examResults').classList.remove('hidden');
        
        // إنشاء جدول النتائج
        const resultsTable = document.getElementById('resultsTable').getElementsByTagName('tbody')[0];
        resultsTable.innerHTML = '';
        
        currentImages.forEach((image, index) => {
            const row = resultsTable.insertRow();
            
            // رقم الشريحة
            const cell1 = row.insertCell(0);
            cell1.textContent = index + 1;
            
            // الصورة
            const cell2 = row.insertCell(1);
            const img = document.createElement('img');
            img.src = `images/${image.file}`;
            img.alt = image.name;
            cell2.appendChild(img);
            
            // اسم الشريحة
            const cell3 = row.insertCell(2);
            cell3.textContent = image.name;
            
            // زر الإضافة للأخطاء
            const cell4 = row.insertCell(3);
            const addToErrorsBtn = document.createElement('button');
            addToErrorsBtn.className = 'btn-secondary';
            addToErrorsBtn.textContent = 'إضافة للأخطاء';
            addToErrorsBtn.addEventListener('click', function() {
                addToErrors(image);
                this.textContent = 'تمت الإضافة';
                this.disabled = true;
            });
            cell4.appendChild(addToErrorsBtn);
        });
    }
    
    // حساب النتيجة
    document.getElementById('calculateResultBtn').addEventListener('click', function() {
        const correctAnswers = parseInt(document.getElementById('correctAnswers').value);
        
        if (isNaN(correctAnswers) || correctAnswers < 0 || correctAnswers > currentImages.length) {
            showNotification('الرجاء إدخال عدد إجابات صحيح', 'error');
            return;
        }
        
        const percentage = Math.round((correctAnswers / currentImages.length) * 100);
        
        // حفظ نتيجة الامتحان
        const examResult = {
            type: currentExam.type,
            date: new Date().toISOString(),
            questions: currentImages.length,
            correct: correctAnswers,
            percentage: percentage
        };
        
        currentStudent.exams.push(examResult);
        localStorage.setItem('currentStudent', JSON.stringify(currentStudent));
        
        // عرض النتيجة
        document.getElementById('scorePercentage').textContent = `${percentage}%`;
        document.getElementById('finalScore').classList.remove('hidden');
        
        // تحديث الإحصائيات
        updateStats();
    });
    
    // إضافة صورة للأخطاء
    function addToErrors(image) {
        // التحقق من وجود الصورة في قائمة الأخطاء
        const exists = currentStudent.errors.some(error => error.file === image.file);
        
        if (!exists) {
            currentStudent.errors.push(image);
            localStorage.setItem('currentStudent', JSON.stringify(currentStudent));
            showNotification('تمت إضافة الصورة إلى قائمة الأخطاء');
        }
    }
    
    // عرض امتحان الأخطاء
    function showErrorExam() {
        if (currentStudent.errors.length === 0) {
            showNotification('لا توجد أخطاء لعرضها', 'error');
            return;
        }
        
        currentImages = [...currentStudent.errors];
        currentExam = { type: 'error' };
        
        // عرض نافذة الامتحان
        examModal.classList.add('active');
        document.getElementById('examTitle').textContent = 'امتحان الأخطاء';
        document.getElementById('examSettings').classList.add('hidden');
        document.getElementById('examContent').classList.remove('hidden');
        document.getElementById('examResults').classList.add('hidden');
        
        // تحديث العداد
        document.getElementById('currentQuestion').textContent = '1';
        document.getElementById('totalQuestions').textContent = currentImages.length;
        
        // عرض الصورة الأولى
        showExamImage(0);
        
        // بدء المؤقت (15 ثانية لكل صورة)
        startTimer(15);
        
        currentImageIndex = 0;
    }
    
    // عرض متصفح الصور
    function showImageBrowser() {
        const modal = document.getElementById('imageModal');
        modal.classList.add('active');
        
        // تحميل المجلدات
        loadFoldersForBrowser();
    }
    
    // تحميل المجلدات لمتصفح الصور
    function loadFoldersForBrowser() {
        const container = document.getElementById('foldersContainer');
        container.innerHTML = '';
        
        const folders = getFolders();
        folders.forEach(folder => {
            const folderCard = document.createElement('div');
            folderCard.className = 'folder-card';
            folderCard.innerHTML = `
                <i class="fas fa-folder"></i>
                <h3>${folder}</h3>
            `;
            
            folderCard.addEventListener('click', function() {
                loadImagesForBrowser(folder);
            });
            
            container.appendChild(folderCard);
        });
    }
    
    // تحميل الصور لمتصفح الصور
    function loadImagesForBrowser(folder) {
        const container = document.getElementById('imagesContainer');
        container.innerHTML = '';
        
        const images = getImagesByFolder(folder);
        images.forEach(image => {
            const imageCard = document.createElement('div');
            imageCard.className = 'image-card';
            imageCard.innerHTML = `
                <img src="images/${image.file}" alt="${image.name}">
                <h4>${image.name}</h4>
            `;
            
            imageCard.addEventListener('click', function() {
                showImageViewer(images, images.indexOf(image));
            });
            
            container.appendChild(imageCard);
        });
    }
    
    // عرض عارض الصور
    function showImageViewer(images, index) {
        currentImages = images;
        currentImageIndex = index;
        
        const modal = document.getElementById('imageModal');
        modal.classList.add('active');
        
        // عرض الصورة الحالية
        updateImageViewer();
    }
    
    // تحديث عارض الصور
    function updateImageViewer() {
        const image = currentImages[currentImageIndex];
        document.getElementById('modalImage').src = `images/${image.file}`;
        document.getElementById('modalImageName').textContent = image.name;
        
        // تحديث الأزرار
        document.getElementById('prevImageBtn').disabled = currentImageIndex === 0;
        document.getElementById('nextImageBtn').disabled = currentImageIndex === currentImages.length - 1;
    }
    
    // الصورة السابقة
    document.getElementById('prevImageBtn').addEventListener('click', function() {
        if (currentImageIndex > 0) {
            currentImageIndex--;
            updateImageViewer();
        }
    });
    
    // الصورة التالية
    document.getElementById('nextImageBtn').addEventListener('click', function() {
        if (currentImageIndex < currentImages.length - 1) {
            currentImageIndex++;
            updateImageViewer();
        }
    });
    
    // خروج من عارض الصور
    document.getElementById('exitImageBtn').addEventListener('click', function() {
        document.getElementById('imageModal').classList.remove('active');
    });
    
    // تحميل المجلدات في صفحة الأطلس
    function loadFolders() {
        const container = document.getElementById('foldersContainer');
        container.innerHTML = '';
        
        const folders = getFolders();
        folders.forEach(folder => {
            const folderCard = document.createElement('div');
            folderCard.className = 'folder-card';
            folderCard.innerHTML = `
                <i class="fas fa-folder"></i>
                <h3>${folder}</h3>
            `;
            
            folderCard.addEventListener('click', function() {
                loadImages(folder);
            });
            
            container.appendChild(folderCard);
        });
    }
    
    // تحميل الصور في صفحة الأطلس
    function loadImages(folder) {
        const container = document.getElementById('imagesContainer');
        container.innerHTML = '';
        
        const images = getImagesByFolder(folder);
        images.forEach(image => {
            const imageCard = document.createElement('div');
            imageCard.className = 'image-card';
            imageCard.innerHTML = `
                <img src="images/${image.file}" alt="${image.name}">
                <h4>${image.name}</h4>
            `;
            
            imageCard.addEventListener('click', function() {
                showImageViewer(images, images.indexOf(image));
            });
            
            container.appendChild(imageCard);
        });
    }
    
    // تحميل الأخطاء
    function loadErrors() {
        const container = document.getElementById('errorsContainer');
        container.innerHTML = '';
        
        if (currentStudent.errors.length === 0) {
            container.innerHTML = '<p>لا توجد أخطاء حالياً</p>';
            return;
        }
        
        currentStudent.errors.forEach(error => {
            const errorCard = document.createElement('div');
            errorCard.className = 'error-card';
            errorCard.innerHTML = `
                <img src="images/${error.file}" alt="${error.name}">
                <h4>${error.name}</h4>
            `;
            
            errorCard.addEventListener('click', function() {
                showImageViewer([error], 0);
            });
            
            container.appendChild(errorCard);
        });
    }
    
    // البحث عن الصور
    document.getElementById('searchBtn').addEventListener('click', function() {
        const searchTerm = document.getElementById('imageSearch').value.trim();
        
        if (!searchTerm) {
            showNotification('الرجاء إدخال كلمة للبحث', 'error');
            return;
        }
        
        const results = searchImage(searchTerm);
        
        const container = document.getElementById('imagesContainer');
        container.innerHTML = '';
        
        if (results.length === 0) {
            container.innerHTML = '<p>لم يتم العثور على نتائج</p>';
            return;
        }
        
        results.forEach(image => {
            const imageCard = document.createElement('div');
            imageCard.className = 'image-card';
            imageCard.innerHTML = `
                <img src="images/${image.file}" alt="${image.name}">
                <h4>${image.name}</h4>
            `;
            
            imageCard.addEventListener('click', function() {
                showImageViewer(results, results.indexOf(image));
            });
            
            container.appendChild(imageCard);
        });
    });
    
    // تحديث صفحة الحساب
    function updateAccountPage() {
        if (!currentStudent) return;
        
        // تحديث الإحصائيات
        document.getElementById('totalExams').textContent = currentStudent.exams.length;
        
        if (currentStudent.exams.length > 0) {
            const avgGrade = currentStudent.exams.reduce((sum, exam) => sum + exam.percentage, 0) / currentStudent.exams.length;
            document.getElementById('avgGrade').textContent = `${Math.round(avgGrade)}%`;
        } else {
            document.getElementById('avgGrade').textContent = '0%';
        }
    }
    
    // حفظ بيانات الحساب
    document.getElementById('saveAccountBtn').addEventListener('click', function() {
        if (!currentStudent) return;
        
        // جمع البيانات
        const accountData = {
            name: document.getElementById('accountName').value,
            surname: document.getElementById('accountSurname').value,
            fatherName: document.getElementById('fatherName').value,
            universityId: document.getElementById('universityId').value,
            studyYear: document.getElementById('studyYear').value,
            university: document.getElementById('university').value
        };
        
        // تحديث بيانات الطالب
        currentStudent = { ...currentStudent, ...accountData };
        localStorage.setItem('currentStudent', JSON.stringify(currentStudent));
        
        showNotification('تم حفظ المعلومات بنجاح');
    });
    
    // الوضع الليلي
    darkModeToggle.addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('darkMode', 'true');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('darkMode', 'false');
        }
    });
    
    // زر التواصل
    contactBtn.addEventListener('click', function() {
        contactModal.classList.add('active');
    });
    
    // تأكيد تسجيل الخروج
    document.getElementById('confirmLogoutBtn').addEventListener('click', function() {
        localStorage.removeItem('currentStudent');
        currentStudent = null;
        
        mainApp.classList.remove('active');
        loginPage.classList.add('active');
        logoutModal.classList.remove('active');
        
        showNotification('تم تسجيل الخروج بنجاح');
    });
    
    // إلغاء تسجيل الخروج
    document.getElementById('cancelLogoutBtn').addEventListener('click', function() {
        logoutModal.classList.remove('active');
    });
    
    // إغلاق النوافذ المنبثقة
    modalCloseButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });
    
    // تحديث الإحصائيات
    function updateStats() {
        if (!currentStudent) return;
        
        // تحديث عدد الامتحانات
        document.getElementById('examCount').textContent = currentStudent.exams.length;
        
        // تحديث متوسط الدرجات
        if (currentStudent.exams.length > 0) {
            const avgScore = currentStudent.exams.reduce((sum, exam) => sum + exam.percentage, 0) / currentStudent.exams.length;
            document.getElementById('avgScore').textContent = `${Math.round(avgScore)}%`;
        } else {
            document.getElementById('avgScore').textContent = '0%';
        }
        
        // تحديث عدد الأخطاء
        document.getElementById('errorCount').textContent = currentStudent.errors.length;
    }
    
    // عرض الإشعارات
    function showNotification(message, type = 'success') {
        notificationText.textContent = message;
        notification.className = 'notification';
        
        if (type === 'error') {
            notification.classList.add('error');
        }
        
        notification.classList.remove('hidden');
        
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    }
    
    // النقر خارج النوافذ المنبثقة لإغلاقها
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // النقر خارج القائمة الجانبية لإغلاقها في الموبايل
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        }
    });
    
    // زر ESC لإغلاق القائمة والنوافذ
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // إغلاق القائمة الجانبية
            if (sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
            
            // إغلاق النوافذ المنبثقة
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
    
    // تحديث عند تغيير حجم الشاشة
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            sidebar.classList.remove('active');
        }
    });
    
    // تهيئة التطبيق
    initApp();
});