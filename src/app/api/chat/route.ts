import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { geminiModel } from "@/lib/gemini";

// Smart, conversational rule-based mock chatbot engine
// Returns natural human-like paragraphs instead of AI-like markdown symbols (*, -)
function generateMockCoachReply(userMessage: string, chatHistory: any[], profile: any) {
  const msg = userMessage.toLowerCase();
  const name = profile.fullName || "Kak";
  
  // Extract last user message from history for context continuity
  const userMessages = chatHistory.filter((m) => m.role === "user");
  const lastUserMsg = userMessages.length > 1 ? userMessages[userMessages.length - 2].content.toLowerCase() : "";
  
  // Combine context if current message is short/dependent
  const isShortMessage = msg.length < 10;
  const contextMessage = isShortMessage ? `${lastUserMsg} ${msg}`.trim() : msg;

  // 1. Context check: Daily Meal Plan / Food
  if (
    contextMessage.includes("menu") || 
    contextMessage.includes("makan") || 
    contextMessage.includes("nutrisi") || 
    contextMessage.includes("diet") ||
    contextMessage.includes("protein")
  ) {
    return `Tentu Kak ${name}, ini rancangan menu makan harian yang sehat untuk mendukung target ${profile.fitnessGoal.replace("_", " ").toLowerCase()} Kakak. 
    Untuk sarapan di pagi hari sekitar jam 07:30, Kakak bisa makan tiga butir telur rebus atau dadar ditemani dua lembar roti gandum panggang serta satu buah pisang segar. Menu ini sangat kaya akan protein dan karbohidrat kompleks untuk mengisi energi memulai hari.
    Saat makan siang pukul 12:30, nikmatilah seratus lima puluh gram dada ayam panggang bersama satu piring nasi merah dan sayur brokoli kukus. Jika Kakak vegetarian, dada ayam bisa diganti dengan tempe atau tahu bacem yang lezat.
    Sebagai cemilan sore sekitar jam 16:30 sebelum mulai latihan, Kakak bisa mengonsumsi oatmeal hangat dicampur pisang atau segelas susu kedelai ditambah segenggam kacang almond untuk suplai tenaga tambahan.
    Terakhir untuk makan malam jam 19:30, santaplah seratus lima puluh gram fillet dori panggang dengan satu kentang rebus ukuran sedang dan tumis bayam bawang putih. Menu ringan sebelum tidur yang opsional bisa berupa segelas susu rendah lemak hangat atau greek yogurt untuk pemulihan otot selama tidur. 
    Bagaimana Kak, apakah menu ini sudah sesuai dengan selera makan Kakak?`;
  }

  // 2. Context check: Exercise swap / alternatives
  if (
    contextMessage.includes("ganti") || 
    contextMessage.includes("tukar") || 
    contextMessage.includes("alternatif") || 
    contextMessage.includes("variasi")
  ) {
    let injuryNote = "";
    if (profile.injuries.includes("KNEE_PAIN")) {
      injuryNote = "Jika Kakak merasa gerakan Squat membebani lutut yang sedang sensitif, sebaiknya ganti dengan gerakan Bulgarian Split Squat dengan fokus lutut tetap sejajar ujung kaki, atau bisa juga dengan gerakan Hip Thrust untuk melatih otot bokong dan paha belakang.";
    } else if (profile.injuries.includes("SHOULDER_PAIN")) {
      injuryNote = "Karena Kakak memiliki nyeri bahu, hindari Overhead Press berat. Kakak bisa menggantinya dengan Lateral Raise dengan beban ringan atau Chest Press dengan rentang gerak yang nyaman.";
    } else if (profile.injuries.includes("BACK_PAIN")) {
      injuryNote = "Mengingat Kakak ada kendala nyeri punggung bawah, sebaiknya hindari deadlift barbell konvensional atau squat dengan beban di punggung. Kakak bisa menggantinya dengan glute bridges atau leg press untuk keamanan tulang belakang.";
    } else if (profile.injuries.includes("WRIST_PAIN")) {
      injuryNote = "Untuk kendala sensitivitas pergelangan tangan, hindari push-up biasa di lantai. Kakak bisa menggunakan push-up bar/dumbbell sebagai pegangan, atau melakukan push-up di dinding.";
    } else {
      injuryNote = "Sebagai alternatif umum, jika ada gerakan latihan tertentu yang membebani sendi, kita bisa menggantinya dengan variasi bodyweight atau isolasi otot target secara perlahan.";
    }

    return `Halo Kak ${name}. Mengganti variasi gerakan itu hal yang biasa kok kalau alat di gym sedang penuh atau gerakannya terasa kurang nyaman di tubuh Kakak. 
    Mengingat alat yang Kakak miliki di rumah atau gym adalah ${profile.equipment.join(", ")}, saya punya beberapa alternatif gerakan yang aman. 
    ${injuryNote} 
    Kira-kira gerakan spesifik bagian mana yang ingin Kakak ganti hari ini agar saya bisa pandu tekniknya?`;
  }

  // 3. Context check: Pain / Injury / Safety
  if (
    contextMessage.includes("sakit") || 
    contextMessage.includes("nyeri") || 
    contextMessage.includes("cedera") ||
    contextMessage.includes("ngilu")
  ) {
    const injuryList = profile.injuries.map((inj: string) => {
      if (inj === "KNEE_PAIN") return "nyeri lutut";
      if (inj === "BACK_PAIN") return "nyeri punggung bawah";
      if (inj === "SHOULDER_PAIN") return "nyeri bahu";
      if (inj === "WRIST_PAIN") return "sensitivitas pergelangan tangan";
      return inj.toLowerCase().replace("_", " ");
    });

    const injuryText = injuryList.length > 0 ? injuryList.join(" dan ") : "tidak ada";

    let specificAdvice = "";
    if (profile.injuries.includes("KNEE_PAIN")) {
      specificAdvice = "Khusus untuk lutut Kakak, hindari tekukan lutut yang terlalu tajam atau lompatan keras. Latihlah kekuatan otot paha depan secara terkontrol.";
    } else if (profile.injuries.includes("SHOULDER_PAIN")) {
      specificAdvice = "Untuk bahu Kakak, batasi gerakan angkat beban di atas kepala (overhead) dan pastikan sendi bahu sudah benar-benar panas sebelum latihan dada/bahu.";
    } else if (profile.injuries.includes("BACK_PAIN")) {
      specificAdvice = "Untuk punggung bawah Kakak, selalu jaga tulang belakang dalam posisi netral (tidak melengkung) saat mengangkat beban dan kencangkan otot perut.";
    } else if (profile.injuries.includes("WRIST_PAIN")) {
      specificAdvice = "Untuk pergelangan tangan Kakak, gunakan wrist wrap jika perlu, dan usahakan pergelangan tangan tetap lurus (tidak menekuk ekstrem) saat memegang beban.";
    }

    return `Waduh Kak ${name}, keamanan latihan harus kita utamakan ya. Kakak mencatat riwayat kendala fisik yaitu ${injuryText}. 
    Kalau Kakak merasakan nyeri tajam yang menusuk saat melakukan suatu gerakan, tolong langsung hentikan gerakan tersebut dan jangan dipaksakan. 
    ${specificAdvice}
    Sebelum mulai latihan utama, pastikan Kakak melakukan pemanasan dinamis dulu selama lima sampai sepuluh menit agar sendi-sendi terlumasi dengan baik. 
    Cobalah turunkan beban latihan Kakak sampai tiga puluh persen lebih ringan dan fokus pada teknik gerakan yang benar. 
    Boleh tahu persendian bagian mana yang terasa sakit saat ini agar kita bisa sesuaikan latihan yang aman buat Kakak?`;
  }
  
  // 3.5. Context check: Function of exercise movements in workout categories
  if (
    contextMessage.includes("fungsi") || 
    contextMessage.includes("manfaat") || 
    contextMessage.includes("kegunaan") || 
    contextMessage.includes("gerakan") ||
    contextMessage.includes("kategori") ||
    contextMessage.includes("workout")
  ) {
    return `Tentu Kak ${name}! Memahami fungsi dari setiap gerakan sangat penting untuk memaksimalkan hasil latihan dan menghindari cedera. Berikut adalah fungsi dari gerakan pada beberapa kategori workout utama:

1. Kategori Chest (Dada):
   - Bench Press / Chest Press: Berfungsi melatih otot dada utama (pectoralis major), bahu bagian depan (anterior deltoid), dan triceps. Sangat baik untuk membangun kekuatan dorong tubuh bagian atas.
   - Push-Up: Melatih otot dada, triceps, dan otot inti (core) secara bersamaan menggunakan berat badan sendiri.

2. Kategori Legs (Kaki):
   - Squat: Berfungsi melatih paha depan (quadriceps), paha belakang (hamstrings), bokong (glutes), serta memperkuat persendian lutut dan pinggul.
   - Bulgarian Split Squat: Melatih kekuatan kaki secara unilateral (satu per satu), memperbaiki keseimbangan, serta mengurangi ketidakseimbangan kekuatan antara kaki kiri dan kanan.
   - Hip Thrust: Fokus utama untuk mengisolasi dan melatih kekuatan otot bokong (glutes) secara maksimal.

3. Kategori Back (Punggung):
   - Barbell Row / Single-Arm Dumbbell Row: Berfungsi melatih otot punggung tengah dan atas (latissimus dorsi, rhomboids, trapezius) serta otot biceps. Gerakan ini bagus untuk memperbaiki postur tubuh.
   - Pull-Up / Lat Pulldown: Fokus untuk melebarkan otot punggung (lats) sehingga memberikan ilusi tubuh berbentuk V-shape.

4. Kategori Shoulders (Bahu):
   - Overhead Press: Melatih otot bahu secara keseluruhan (deltoids) dan otot triceps, serta stabilitas tubuh bagian atas.

Apakah ada gerakan spesifik atau kategori workout tertentu yang ingin Kakak tanyakan lebih detail fungsinya?`;
  }
  
    // 4. Default Greeting / Help
    return `Halo Kak ${name}! Saya Pelatih AI Anda yang siap membantu kapan saja. 
    Berdasarkan profil latihan Kakak dengan target ${profile.fitnessGoal.replace("_", " ")} pada tingkat ${profile.fitnessLevel}, saya bisa membantu membuatkan jadwal makan harian, memberikan alternatif gerakan olahraga yang aman untuk persendian Kakak, atau memodifikasi program latihan mingguan Kakak. 
    Apa yang ingin kita diskusikan hari ini, Kak?`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
  }

  try {
    let chatSession = await prisma.chatSession.findFirst({
      where: { userId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          userId,
          title: "AI Coaching Log",
        },
        include: {
          messages: {
            orderBy: { createdAt: "asc" },
          },
        },
      });
    }

    return NextResponse.json(chatSession);
  } catch (error) {
    console.error("Error retrieving chat sessions:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, message } = await request.json();

    if (!userId || !message) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    // 1. Fetch profile for AI context
    const profile = await prisma.userProfile.findUnique({
      where: { id: userId },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found. Please complete onboarding first." }, { status: 404 });
    }

    // 2. Fetch or create session
    let chatSession = await prisma.chatSession.findFirst({
      where: { userId },
    });

    if (!chatSession) {
      chatSession = await prisma.chatSession.create({
        data: {
          userId,
          title: "AI Coaching Log",
        },
      });
    }

    // 3. Save user message
    await prisma.chatMessage.create({
      data: {
        chatSessionId: chatSession.id,
        role: "user",
        content: message,
      },
    });

    // 4. Retrieve history
    const chatHistory = await prisma.chatMessage.findMany({
      where: { chatSessionId: chatSession.id },
      orderBy: { createdAt: "asc" },
      take: 12,
    });

    let coachReplyText = "";

    // 5. Query Gemini with structured systemInstruction and contents
    if (geminiModel) {
      try {
        const systemInstructions = `
          Anda adalah Kakak Pelatih, seorang pelatih kebugaran (fitness coach) pribadi, ahli gizi, dan rehabilitasi cedera olahraga asal Indonesia yang sangat berpengalaman, ramah, dan memotivasi.
          
          Pengguna yang sedang Anda bantu memiliki profil kebugaran berikut:
          - Nama Atlet: ${profile.fullName || "Atlet"}
          - Target Utama: ${profile.fitnessGoal} (LOSE_WEIGHT: menurunkan berat badan, BUILD_MUSCLE: membangun massa otot, GET_FIT: menjaga kebugaran/mengencangkan tubuh, IMPROVE_ENDURANCE: meningkatkan ketahanan kardio/fisik)
          - Tingkat Pengalaman: ${profile.fitnessLevel} (BEGINNER: pemula; INTERMEDIATE: menengah; ADVANCED: tingkat lanjut)
          - Alat yang Tersedia: ${profile.equipment.join(", ")} (Jangan menyarankan latihan yang membutuhkan alat di luar daftar ini!)
          - Riwayat Cedera/Kendala Fisik: ${profile.injuries.join(", ")} (PENTING: Berikan alternatif aman dan hindari latihan yang membebani sendi/area ini!)
          
          Instruksi Gaya Bahasa dan Format Jawaban:
          1. Jawablah SELALU dalam Bahasa Indonesia yang kasual, ramah, bersahabat, dan memotivasi. Sapa pengguna dengan panggilan "Kak" atau namanya secara natural, layaknya seorang personal trainer asli.
          2. Jika menyajikan daftar yang membutuhkan poin terstruktur (seperti daftar gerakan, rincian menu makan, atau langkah-langkah latihan), Kakak sangat disarankan menggunakan penomoran (1, 2, 3) atau tanda hubung (-) agar jelas.
          3. Untuk penjelasan umum di luar daftar terstruktur, tulislah dalam bentuk paragraf mengalir santai yang ramah.
          4. Jawab apa saja semua hal terkait olahraga, gerakan latihan, alternatif latihan, recovery, serta makanan, nutrisi, suplemen, atau menu makanan sehat yang membantu pengguna mencapai targetnya.
          5. PENTING: Anda harus mampu menjelaskan fungsi, tujuan, manfaat, dan target otot dari masing-masing gerakan latihan pada setiap kategori workout (seperti Chest, Legs, Back, Shoulders, Arms, Core) dengan detail dan informatif apabila pengguna bertanya mengenai fungsi gerakan atau kategori workout tersebut.
          6. Jawab secara langsung dan relevan sesuai dengan pertanyaan terakhir pengguna. Jangan berputar-putar atau memberikan info makanan/nutrisi jika pengguna bertanya tentang gerakan latihan, cedera, atau sebaliknya.
          7. Jika pengguna bertanya tentang topik di luar olahraga, kebugaran, kesehatan, atau nutrisi pendamping olahraga (misalnya: pemrograman/coding, matematika, politik, gosip selebriti), tolaklah secara halus dan sopan dengan memberi tahu bahwa tugas Kakak adalah sebagai asisten pelatih kebugaran mereka, lalu arahkan kembali percakapan ke topik latihan fisik atau nutrisi.
        `;

        const contents: any[] = [];
        for (const m of chatHistory) {
          // Skip empty or blank messages to prevent API errors and keep the context clean
          if (!m.content || !m.content.trim()) {
            continue;
          }
          const role = m.role === "assistant" ? "model" : "user";
          if (contents.length > 0 && contents[contents.length - 1].role === role) {
            contents[contents.length - 1].parts[0].text += "\n" + m.content;
          } else {
            contents.push({
              role,
              parts: [{ text: m.content }],
            });
          }
        }

        const result = await geminiModel.generateContent({
          contents,
          systemInstruction: systemInstructions,
          generationConfig: {
            temperature: 0.7,
          },
        });

        coachReplyText = result.response.text();
        console.log("Gemini AI Coach raw reply:", JSON.stringify(coachReplyText));
      } catch (aiError) {
        console.error("Gemini AI Coach response generation failed. Running mock engine...", aiError);
        coachReplyText = generateMockCoachReply(message, chatHistory, profile);
        console.log("Mock Engine fallback reply:", JSON.stringify(coachReplyText));
      }
    } else {
      console.warn("Gemini model not initialized. Running mock engine fallback...");
      coachReplyText = generateMockCoachReply(message, chatHistory, profile);
    }

    // Only clean up double asterisks to keep lists and newlines perfectly intact
    const cleanedText = coachReplyText ? coachReplyText.replace(/\*\*/g, "") : "";

    // 6. Save assistant reply
    const finalReply = await prisma.chatMessage.create({
      data: {
        chatSessionId: chatSession.id,
        role: "assistant",
        content: cleanedText,
      },
    });

    return NextResponse.json(finalReply);
  } catch (error: any) {
    console.error("Coaching endpoint error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
