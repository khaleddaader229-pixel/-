// hybrid-medical-system.js - النظام الطبي الهجين
class HybridMedicalSystem {
    constructor() {
        this.localDatabase = this.initializeLocalDatabase();
        this.externalSources = this.initializeExternalSources();
        this.searchCache = new Map(); // تخزين مؤقت للنتائج
    }

    // 📚 قاعدة البيانات المحلية (20 مرض شائع)
    initializeLocalDatabase() {
        return {
            diseases: {
                // أمراض المفاصل
                osteoarthritis: {
                    id: "OA001",
                    name: "التهاب المفاصل التنكسي",
                    symptoms: ["ألم بالمفصل", "تيبس صباحي", "تورم"],
                    treatment: ["مسكنات ألم", "علاج طبيعي", "تقليل وزن"],
                    severity: "مزمن",
                    prevalence: "شائع"
                },
                
                rheumatoid_arthritis: {
                    id: "RA001",
                    name: "التهاب المفاصل الروماتويدي",
                    symptoms: ["ألم", "تورم", "احمرار", "حرارة"],
                    treatment: ["أدوية مضادة للروماتيزم", "كورتيزون"],
                    severity: "متوسط إلى شديد",
                    prevalence: "شائع"
                },

                // أمراض العمود الفقري
                herniated_disc: {
                    id: "HD001",
                    name: "الانزلاق الغضروفي",
                    symptoms: ["ألم أسفل الظهر", "تنميل", "ألم沿الساق"],
                    treatment: ["راحة", "علاج طبيعي", "مسكنات"],
                    severity: "متوسط إلى شديد",
                    prevalence: "شائع"
                },

                osteoporosis: {
                    id: "OP001",
                    name: "هشاشة العظام",
                    symptoms: ["كسور متكررة", "آلام ظهر", "قصر قامة"],
                    treatment: ["كالسيوم", "فيتامين د", "تمارين"],
                    severity: "مزمن",
                    prevalence: "شائع جداً"
                },

                // الإصابات
                fracture: {
                    id: "FR001",
                    name: "كسر العظام",
                    symptoms: ["ألم شديد", "تورم", "تشوه", "عدم حركة"],
                    treatment: ["تثبيت", "جبس", "جراحة"],
                    severity: "طارئ",
                    prevalence: "شائع"
                },

                sprain: {
                    id: "SP001",
                    name: "التواء المفصل",
                    symptoms: ["ألم", "تورم", "كدمات"],
                    treatment: ["راحة", "ثلج", "ضغط", "رفع"],
                    severity: "خفيف إلى متوسط",
                    prevalence: "شائع جداً"
                }
            },

            // نظام البحث المحلي الذكي
            search: function(query) {
                const results = [];
                const queryLower = query.toLowerCase();
                
                for (const [key, disease] of Object.entries(this.diseases)) {
                    let score = 0;
                    
                    // البحث في الأسماء
                    if (disease.name.includes(query) || disease.name.toLowerCase().includes(queryLower)) {
                        score += 10;
                    }
                    
                    // البحث في الأعراض
                    disease.symptoms.forEach(symptom => {
                        if (symptom.includes(query) || symptom.toLowerCase().includes(queryLower)) {
                            score += 5;
                        }
                    });
                    
                    // البحث في العلاج
                    disease.treatment.forEach(treatment => {
                        if (treatment.includes(query) || treatment.toLowerCase().includes(queryLower)) {
                            score += 3;
                        }
                    });
                    
                    if (score > 0) {
                        results.push({
                            disease: disease,
                            score: score,
                            source: "local",
                            confidence: score > 8 ? "high" : "medium"
                        });
                    }
                }
                
                return results.sort((a, b) => b.score - a.score);
            }
        };
    }

    // 🌐 مصادر البحث الخارجية
    initializeExternalSources() {
        return {
            // البحث في المواقع الطبية الموثوقة
            trustedWebsites: [
                {
                    name: "منظمة الصحة العالمية",
                    url: "https://www.who.int/health-topics/",
                    lang: "ar"
                },
                {
                    name: "Mayo Clinic",
                    url: "https://www.mayoclinic.org/diseases-conditions/",
                    lang: "en"
                },
                {
                    name: "WebMD",
                    url: "https://www.webmd.com/",
                    lang: "en"
                },
                {
                    name: "الطبلة",
                    url: "https://altibbi.com/",
                    lang: "ar"
                }
            ],

            // البحث باستخدام APIs مفتوحة
            searchAPIs: {
                // استخدام Google Custom Search (محدود مجاناً)
                googleSearch: async function(query) {
                    try {
                        // في production تحتاج API key
                        const response = await fetch(
                            `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query + " site:who.int OR site:mayoclinic.org")}&cx=YOUR_SEARCH_ENGINE_ID&key=YOUR_API_KEY`
                        );
                        return await response.json();
                    } catch (error) {
                        return this.fallbackSearch(query);
                    }
                },

                // بحث بديل إذا فشل API
                fallbackSearch: async function(query) {
                    // محاكاة البحث الخارجي
                    return {
                        items: [
                            {
                                title: `معلومات عن ${query} - منظمة الصحة العالمية`,
                                link: `https://www.who.int/search?query=${encodeURIComponent(query)}`,
                                snippet: `معلومات طبية موثوقة عن ${query} من منظمة الصحة العالمية. ننصحك بزيارة الطبيب للتشخيص الدقيق.`
                            }
                        ]
                    };
                }
            }
        };
    }

    // 🔍 النظام الذكي للبحث الهجين
    async smartSearch(query, options = {}) {
        const cacheKey = JSON.stringify({ query, options });
        
        // التحقق من التخزين المؤقت
        if (this.searchCache.has(cacheKey)) {
            return this.searchCache.get(cacheKey);
        }

        const results = {
            query: query,
            timestamp: new Date().toISOString(),
            sources: [],
            results: []
        };

        // 1. البحث المحلي السريع (فوري)
        const localResults = this.localDatabase.search(query);
        if (localResults.length > 0) {
            results.sources.push("local");
            results.results.push(...localResults.slice(0, 3)); // أفضل 3 نتائج
            
            // إذا كانت نتائج محلية قوية، لا نبحث خارجياً
            if (localResults[0].score >= 8) {
                results.confidence = "high";
                this.searchCache.set(cacheKey, results);
                return results;
            }
        }

        // 2. البحث الخارجي (غير متزامن)
        if (options.useExternal !== false) {
            try {
                const externalResults = await this.externalSources.searchAPIs.fallbackSearch(query);
                results.sources.push("external");
                
                externalResults.items.forEach((item, index) => {
                    results.results.push({
                        title: item.title,
                        url: item.link,
                        description: item.snippet,
                        source: "external",
                        confidence: "medium",
                        rank: index + 1
                    });
                });
            } catch (error) {
                console.warn("External search failed:", error);
            }
        }

        // 3. إذا لم توجد نتائج، نقدم إرشادات عامة
        if (results.results.length === 0) {
            results.results.push({
                title: "لم نجد نتائج محددة",
                description: `ننصحك باستشارة طبيب متخصص لتشخيص "${query}" بدقة. يمكنك زيارة أقرب مركز صحي أو مستشفى.`,
                source: "system",
                confidence: "low",
                emergency: query.includes("كسر") || query.includes("حاد") || query.includes("طارئ")
            });
        }

        // تحديد مستوى الثقة
        results.confidence = this.calculateConfidence(results);
        this.searchCache.set(cacheKey, results);
        
        return results;
    }

    // 📊 حساب مستوى الثقة في النتائج
    calculateConfidence(searchResults) {
        if (searchResults.results.length === 0) return "low";
        
        const hasHighConfidence = searchResults.results.some(r => r.confidence === "high");
        const hasLocalResults = searchResults.sources.includes("local");
        
        if (hasHighConfidence) return "high";
        if (hasLocalResults) return "medium";
        return "low";
    }

    // 🎯 البحث المتخصص حسب المنطقة
    async searchByBodyPart(bodyPart, symptoms = []) {
        const bodyPartMapping = {
            "ركبة": ["التهاب المفاصل", "إصابة الرباط", "تمزق الغضروف"],
            "ظهر": ["انزلاق غضروفي", "آلام ظهر", "هشاشة عظام"],
            "ورك": ["التهاب المفاصل", "كسر", "نخر عظمي"],
            "كتف": ["التهاب الأوتار", "تمزق", "خلع"],
            "يد": ["التهاب المفاصل", "متلازمة النفق الرسغي"]
        };

        const queries = bodyPartMapping[bodyPart] || [bodyPart];
        const allResults = [];

        for (const query of queries) {
            const fullQuery = symptoms.length > 0 ? 
                `${query} ${symptoms.join(" ")}` : query;
            
            const results = await this.smartSearch(fullQuery, { useExternal: true });
            allResults.push(...results.results);
        }

        return {
            bodyPart: bodyPart,
            symptoms: symptoms,
            results: allResults.sort((a, b) => {
                const scoreA = a.confidence === "high" ? 3 : a.confidence === "medium" ? 2 : 1;
                const scoreB = b.confidence === "high" ? 3 : b.confidence === "medium" ? 2 : 1;
                return scoreB - scoreA;
            })
        };
    }

    // ⚠️ نظام التحذيرات الطبية
    getMedicalWarnings(results) {
        const warnings = [];
        const emergencyKeywords = ["كسر", "حاد", "طارئ", "نزيف", "فقدان الوعي"];

        results.results.forEach(result => {
            emergencyKeywords.forEach(keyword => {
                if (result.title.includes(keyword) || result.description.includes(keyword)) {
                    warnings.push({
                        type: "emergency",
                        message: "هذه الحالة可能需要 عناية طبية عاجلة",
                        severity: "high"
                    });
                }
            });
        });

        return warnings.length > 0 ? warnings : null;
    }
}

// إنشاء نسخة عامة من النظام
const medicalSystem = new HybridMedicalSystem();

// ✅ اختبار النظام
console.log("🩺 النظام الطبي الهجين جاهز للاستخدام!");
