// بيانات الأمراض والتشخيصات// medical-database.js - قاعدة بيانات أمراض العظام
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
            treatment: ["الراحة", "كمادات دافئة", "تمارين استطالة"],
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
    ],
    shoulders: [
        {
            name: "التهاب الأوتار",
            symptoms: ["ألم عند رفع الذراع", "تيبس الكتف"],
            treatment: ["راحة", "تمارين استطالة", "مسكنات"],
            confidence: 70
        },
        {
            name: "خلع الكتف",
            symptoms: ["ألم شديد", "تشوه في شكل الكتف", "عدم القدرة على الحركة"],
            treatment: ["راحة تامة", "تثبيت الكتف", "استشارة طبية عاجلة"],
            confidence: 90
        }
    ],
    pelvis: [
        {
            name: "التهاب مفصل الحوض",
            symptoms: ["ألم في الأرداف", "صعوبة في المشي", "ألم عند الجلوس"],
            treatment: ["علاج طبيعي", "مسكنات", "تمارين تقوية"],
            confidence: 65
        }
    ],
    feet: [
        {
            name: "التهاب اللفافة الأخمصية",
            symptoms: ["ألم في باطن القدم", "ألم عند الاستيقاظ", "صعوبة في المشي"],
            treatment: ["تمارين استطالة", "مسكنات", "أحذية طبية"],
            confidence: 75
        },
        {
            name: "التواء الكاحل",
            symptoms: ["ألم حاد", "تورم", "كدمات", "صعوبة في المشي"],
            treatment: ["راحة", "ثلج", "ضغط", "رفع القدم", "مسكنات"],
            confidence: 80
        }
    ]
};

// النظام الطبي الهجين المبسط
const medicalSystem = {
    smartSearch: function(query) {
        console.log("🔍 البحث عن:", query);
        
        // محاكاة بحث سريع
        return new Promise((resolve) => {
            setTimeout(() => {
                // تحليل الاستعلام لتحديد أفضل نتيجة
                let bestMatch = null;
                let maxScore = 0;
                
                // البحث في جميع الأمراض
                for (const [bodyPart, diseaseList] of Object.entries(diseases)) {
                    diseaseList.forEach(disease => {
                        let score = 0;
                        
                        // حساب درجة التطابق مع الاستعلام
                        if (query.includes(bodyPart)) score += 3;
                        if (disease.name.includes(query) || query.includes(disease.name)) score += 5;
                        
                        disease.symptoms.forEach(symptom => {
                            if (query.includes(symptom)) score += 2;
                        });
                        
                        if (score > maxScore) {
                            maxScore = score;
                            bestMatch = disease;
                        }
                    });
                }
                
                const results = {
                    query: query,
                    confidence: maxScore > 5 ? "high" : "medium",
                    results: [
                        {
                            title: bestMatch ? bestMatch.name : "تشخيص أولي",
                            description: bestMatch ? 
                                `الأعراض: ${bestMatch.symptoms.join('، ')}. العلاج: ${bestMatch.treatment.join('، ')}` :
                                "بناءً على الأعراض المذكورة، ننصحك باستشارة طبيب متخصص",
                            source: "local",
                            confidence: bestMatch ? "high" : "medium",
                            disease: bestMatch
                        }
                    ]
                };
                
                resolve(results);
            }, 1000);
        });
    },
    
    getMedicalWarnings: function(results) {
        const warnings = [];
        const emergencyKeywords = ["حاد", "طارئ", "خلع", "كسر", "نزيف"];
        
        if (results.results[0] && results.results[0].disease) {
            const disease = results.results[0].disease;
            
            emergencyKeywords.forEach(keyword => {
                if (disease.name.includes(keyword) || disease.symptoms.some(s => s.includes(keyword))) {
                    warnings.push({
                        type: "emergency",
                        message: "هذه الحالة可能需要 عناية طبية عاجلة. يرجى التوجه لأقرب مستشفى.",
                        severity: "high"
                    });
                }
            });
        }
        
        return warnings.length > 0 ? warnings : null;
    }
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
});

// إعادة التشغيل
document.getElementById('restartBtn').addEventListener('click', () => {
    resetApp();
    showScreen('welcome');
});

// زر الطوارئ
document.getElementById('emergencyBtn').addEventListener('click', () => {
    alert('🚨 في حالة الطوارئ، يرجى الاتصال بالطوارئ فوراً أو التوجه لأقرب مستشفى\n📞 رقم الطوارئ: 123');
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
    const swellingValue = document.querySelector('input[name="swelling"]:checked');
    userSymptoms = {
        painLevel: parseInt(document.querySelector('.pain-slider').value),
        duration: document.getElementById('painDuration').value,
        swelling: swellingValue ? swellingValue.value : 'no'
    };
}

// دالة showResults المحدثة
async function showResults() {
    const resultsDiv = document.getElementById('resultsContent');
    const currentSymptoms = collectSymptoms();
    
    // إظهار تحميل
    resultsDiv.innerHTML = '<div class="loading">🔍 جاري البحث في المصادر الطبية...</div>';
    showScreen('results');
    
    try {
        // بناء استعلام البحث
        const painLevelText = currentSymptoms.painLevel > 7 ? "ألم شديد" : 
                             currentSymptoms.painLevel > 4 ? "ألم متوسط" : "ألم خفيف";
        
        const searchQuery = `${selectedArea} ${painLevelText} ${currentSymptoms.swelling === 'yes' ? 'تورم' : ''} ${currentSymptoms.duration !== 'recent' ? 'مزمن' : ''}`.trim();
        
        const results = await medicalSystem.smartSearch(searchQuery);
        displayHybridResults(results);
        
    } catch (error) {
        console.error("خطأ في البحث:", error);
        showLocalResults();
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
                    <h4>${result.title}</h4>
                </div>
                <div class="result-content">
                    <p>${result.description}</p>
                    ${result.confidence === 'high' ? `<div class="confidence">دقة عالية</div>` : ''}
                </div>
            </div>
        `;
    });
    
    // إضافة التحذيرات
    const warnings = medicalSystem.getMedicalWarnings(results);
    if (warnings) {
        html += `<div class="warnings">`;
        warnings.forEach(warning => {
            html += `<div class="warning ${warning.severity}">⚠️ ${warning.message}</div>`;
        });
        html += `</div>`;
    }
    
    html += `
        <div class="disclaimer">
            ⚠️ هذا التشخيص أولي واسترشادي فقط - استشر طبيباً متخصصاً للتشخيص الدقيق
        </div>
    </div>`;
    
    resultsDiv.innerHTML = html;
}

// النسخة الاحتياطية (البحث المحلي فقط)
function showLocalResults() {
    const resultsDiv = document.getElementById('resultsContent');
    const currentSymptoms = collectSymptoms();
    
    const possibleDiseases = diseases[selectedArea] || [];
    
    if (possibleDiseases.length > 0) {
        // اختيار المرض المناسب بناءً على الأعراض
        let bestMatch = possibleDiseases[0];
        let maxScore = 0;
        
        possibleDiseases.forEach(disease => {
            let score = 0;
            
            // حساب درجة التطابق مع الأعراض
            if (currentSymptoms.painLevel > 7 && disease.symptoms.some(s => s.includes("حاد"))) score += 3;
            if (currentSymptoms.painLevel <= 4 && disease.symptoms.some(s => s.includes("خفيف"))) score += 2;
            if (currentSymptoms.swelling === 'yes' && disease.symptoms.some(s => s.includes("تورم"))) score += 2;
            if (currentSymptoms.duration !== 'recent' && disease.symptoms.some(s => s.includes("مزمن"))) score += 1;
            
            if (score > maxScore) {
                maxScore = score;
                bestMatch = disease;
            }
        });
        
        resultsDiv.innerHTML = `
            <div class="results-box">
                <div class="diagnosis">التشخيص المحتمل: ${bestMatch.name}</div>
                <div class="confidence">نسبة الثقة: ${bestMatch.confidence}%</div>
                <div class="symptoms">
                    <strong>الأعراض النموذجية:</strong><br>
                    ${bestMatch.symptoms.join('، ')}
                </div>
                <div class="treatment">
                    <strong>العلاج المقترح:</strong><br>
                    ${bestMatch.treatment.join(' - ')}
                </div>
                <div class="disclaimer">
                    ⚠️ هذا التشخيص أولي واسترشادي فقط - استشر طبيباً متخصصاً للتشخيص الدقيق
                </div>
            </div>
        `;
    } else {
        resultsDiv.innerHTML = `
            <div class="results-box">
                <p>🔍 لم نتمكن من تحديد تشخيص محدد لمنطقة ${selectedArea}</p>
                <p>ننصحك باستشارة طبيب عظام متخصص للتقييم الدقيق</p>
                <div class="disclaimer">
                    ⚠️ هذه المعلومات استرشادية فقط ولا تغني عن زيارة الطبيب
                </div>
            </div>
        `;
    }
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

// إضافة CSS ديناميكي للنتائج الهجينة
const style = document.createElement('style');
style.textContent = `
    .hybrid-results { max-width: 100%; }
    .search-info { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #e2e8f0; }
    .confidence-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
    .confidence-badge.high { background: #d1fae5; color: #065f46; }
    .confidence-badge.medium { background: #fef3c7; color: #92400e; }
    .confidence-badge.low { background: #fee2e2; color: #991b1b; }
    .result-item { background: #f8fafc; border-radius: 10px; padding: 15px; margin-bottom: 15px; border-left: 4px solid #2563eb; }
    .result-item.local { border-left-color: #10b981; }
    .result-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .source-badge { background: #2563eb; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
    .warnings { margin-top: 20px; }
    .warning { padding: 10px; border-radius: 5px; margin-bottom: 10px; }
    .warning.high { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }
    .loading { text-align: center; padding: 40px; font-size: 18px; color: #6b7280; }
`;
document.head.appendChild(style);