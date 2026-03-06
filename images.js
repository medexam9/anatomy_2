// قاعدة بيانات الصور التشريحية
const anatomyImages = [
    {
        "file": "الثقبة_المدورة.png",
        "folder": "الجمجمة",
        "name": "الثقبة_المدورة"
    },
    {
        "file": "الثقبة_الممزقة.png",
        "folder": "الجمجمة",
        "name": "الثقبة_الممزقة"
    },
    {
        "file": "الثقبة_الممزقة_1.png",
        "folder": "الجمجمة",
        "name": "الثقبة_الممزقة_1"
    },
    {
        "file": "الثقبة_الوجنية.png",
        "folder": "الجمجمة",
        "name": "الثقبة_الوجنية"
    },
    {
        "file": "الثقبة_شوكية.png",
        "folder": "الجمجمة",
        "name": "الثقبة_شوكية"
    },
    {
        "file": "الثقبة_فوق_البكرة.png",
        "folder": "الجمجمة",
        "name": "الثقبة_فوق_البكرة"
    },
    {
        "file": "الجناح_الصغير.png",
        "folder": "الجمجمة",
        "name": "الجناح_الصغير"
    },
    {
        "file": "الجناح_الكبير.png",
        "folder": "الجمجمة",
        "name": "الجناح_الكبير"
    },
    {
        "file": "الجناح_الكبير_للوتدي.png",
        "folder": "الجمجمة",
        "name": "الجناح_الكبير_للوتدي"
    },
    {
        "file": "الحديبة_البلعومية.png",
        "folder": "الجمجمة",
        "name": "الحديبة_البلعومية"
    }
];

// جلب المجلدات
function getFolders() {
    const folders = [...new Set(anatomyImages.map(image => image.folder))];
    return folders;
}

// جلب الصور حسب المجلد
function getImagesByFolder(folder) {
    return anatomyImages.filter(image => image.folder === folder);
}

// جلب جميع الصور
function getAllImages() {
    return [...anatomyImages];
}

// جلب صور عشوائية
function getRandomImages(images, count) {
    const shuffled = [...images].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, shuffled.length));
}

// البحث عن صور
function searchImage(query) {
    if (!query || typeof query !== 'string') {
        return [];
    }
    
    const lowerQuery = query.toLowerCase();
    return anatomyImages.filter(image => 
        image.name.toLowerCase().includes(lowerQuery) ||
        image.folder.toLowerCase().includes(lowerQuery)
    );
}