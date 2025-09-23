// بيانات الأمراض والتشخيصات
const diseases = {
    head: [
        {
            name: "صداع التوتر",
            symptoms: ["ألم خفيف إلى متوسط", "بدون تورم"],
            treatment: ["مسكنات الألم", "الراحة", "تقليل التوتر"],
            confidence: 70
        },
        {
            name: "التهاب الجيوب الأنفية",
            symptoms: ["ألم حول العينين والجبهة", "احتقان الأنف"],
            treatment: ["مضادات الاحتقان", "مسكنات الألم", "استشارة طبية"],
            confidence: 60
        }
    ],
    back: [
        {
            name: "آلام الظهر الميكانيكية",
            symptoms: ["ألم يزداد مع الحركة", "تحسن مع الراحة"],
            treatment: ["الراحة", "كمادات دافئة", "تمارين stretching"],
            confidence: 75
        },
        {
            name: "انزلاق غضروفي",
            symptoms: ["ألم حاد", "تنميل في الأطراف", "ألم ينتشر للساق"],
            treatment: ["راحة تامة", "مسكنات قوية", "استشارة طبية عاجلة"],
            confidence: 80
        }
    ],
    knees: [
        {
            name: "التهاب المفاصل",
            symptoms: ["ألم مزمن", "تورم", "تيبس بالمفصل"],
            treatment: ["مسكنات", "كمادات باردة", "تمارين خفيفة"],
            confidence: 65
        },
        {
            name: "إصابة الرباط الصليبي",
            symptoms: ["ألم حاد مفاجئ", "تورم سريع", "عدم ثبات بالركبة"],
            treatment: ["راحة تامة", "كمادات ثلج", "استشارة طبية عاجلة"],
            confidence: 85
        }
    ]
};

// العناصر الأساسية
const screens = {
    welcome: document.getElementById('welcomeScreen'),
    painLocation: document.getElementById('painLocationScreen'),
    symptoms: document.getElementById('symptomsScreen'),
    results: document.getElementById('resultsScreen')
};

// المتغيرات العالمية
let selectedArea = '';
let userSymptoms = {};

// أحداث الأزرار
document.getElementById('startBtn').addEventListener('click', () => {
    showScreen('painLocation');
});

document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const currentScreen = e.target.closest('.screen').id;
        if (currentScreen === 'painLocationScreen') {
            showScreen('welcome');
        } else if (currentScreen === 'symptomsScreen') {
            showScreen('painLocation');
        }
    });
});

// اختيار منطقة الألم
document.querySelectorAll('.body-area').forEach(area => {
    area.addEventListener('click', () => {
        // إلغاء اختيار الجميع
        document.querySelectorAll('.body-area').forEach(a => a.classList.remove('selected'));
        
        // اختيار المنطقة الحالية
        area.classList.add('selected');
        selectedArea = area.dataset.area;
        
        // تفعيل زر التالي
        document.getElementById('nextToSymptoms').disabled = false;
    });
});

// الانتقال لشاشة الأعراض
document.getElementById('nextToSymptoms').addEventListener('click', () => {
    if (selectedArea) {
        showScreen('symptoms');
    }
});

// متابعة شدة الألم
document.querySelector('.pain-slider').addEventListener('input', (e) => {
    document.getElementById('painValue').textContent = e.target.value;
});

// الحصول على النتائج
document.getElementById('getResults').addEventListener('click', () => {
    collectSymptoms();
    showResults();
    showScreen('results');
});

// إعادة التشغيل
document.getElementById('restartBtn').addEventListener('click', () => {
    resetApp();
    showScreen('welcome');
});

// زر الطوارئ
document.getElementById('emergencyBtn').addEventListener('click', () => {
    alert('🚨 في حالة الطوارئ، يرجى الاتصال بالطوارئ فوراً أو التوجه لأقرب مستشفى');
});

// وظائف المساعدة
function showScreen(screenName) {
    // إخفاء جميع الشاشات
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    
    // إظهار الشاشة المطلوبة
    switch(screenName) {
        case 'welcome':
            screens.welcome.classList.add('active');
            break;
        case 'painLocation':
            screens.painLocation.classList.add('active');
            break;
        case 'symptoms':
            screens.symptoms.classList.add('active');
            break;
        case 'results':
            screens.results.classList.add('active');
            break;
    }
}

function collectSymptoms() {
    userSymptoms = {
        painLevel: document.querySelector('.pain-slider').value,
        duration: document.getElementById('painDuration').value,
        swelling: document.querySelector('input[name="swelling"]:checked')?.value || 'no'
    };
}

// في script.js - استبدال دالة showResults
async function showResults() {
    const resultsDiv = document.getElementById('resultsContent');
    const userSymptoms = collectSymptoms();
    
    // إظهار تحميل
    resultsDiv.innerHTML = '<div class="loading">🔍 جاري البحث في المصادر الطبية...</div>';
    
    try {
        // استخدام النظام الهجين
        const searchQuery = `${selectedArea} ${userSymptoms.painLevel > 7 ? "ألم شديد" : "ألم"} ${userSymptoms.swelling === 'yes' ? "تورم" : ""}`;
        
        const results = await medicalSystem.smartSearch(searchQuery, {
            useExternal: true
        });
        
        displayHybridResults(results);
        
    } catch (error) {
        resultsDiv.innerHTML = `
            <div class="error">
                <p>⚠️ حدث خطأ في البحث</p>
                <p>جاري استخدام المعلومات المحلية...</p>
                <button onclick="showLocalResults()">عرض النتائج المحلية</button>
            </div>
        `;
    }
}

// عرض النتائج الهجينة
function displayHybridResults(results) {
    const resultsDiv = document.getElementById('resultsContent');
    
    let html = `<div class="hybrid-results">
        <div class="search-info">
            <h3>نتائج البحث عن: "${results.query}"</h3>
            <span class="confidence-badge ${results.confidence}">ثقة: ${results.confidence}</span>
        </div>`;
    
    results.results.forEach((result, index) => {
        html += `
            <div class="result-item ${result.source}">
                <div class="result-header">
                    <span class="source-badge">${result.source === 'local' ? 'محلي' : 'خارجي'}</span>
                    <h4>${result.title || result.disease.name}</h4>
                </div>
                <div class="result-content">
                    <p>${result.description || result.disease.treatment.join(' - ')}</p>
                    ${result.url ? `<a href="${result.url}" target="_blank" class="external-link">المصدر</a>` : ''}
                </div>
            </div>
        `;
    });
    
    // إضافة التحذيرات
    const warnings = medicalSystem.getMedicalWarnings(results);
    if (warnings) {
        html += `<div class="warnings">${warnings.map(w => `<div class="warning ${w.severity}">⚠️ ${w.message}</div>`).join('')}</div>`;
    }
    
    html += `</div>`;
    resultsDiv.innerHTML = html;
}
function resetApp() {
    selectedArea = '';
    userSymptoms = {};
    
    // إعادة تعيين الواجهة
    document.querySelectorAll('.body-area').forEach(a => a.classList.remove('selected'));
    document.querySelector('.pain-slider').value = 5;
    document.getElementById('painValue').textContent = '5';
    document.getElementById('painDuration').value = 'recent';
    document.querySelectorAll('input[name="swelling"]').forEach(input => input.checked = false);
}

// التهيئة الأولية
document.addEventListener('DOMContentLoaded', () => {
    showScreen('welcome');
});
