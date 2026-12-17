# -*- coding: utf-8 -*-
"""Quiz content for HIMSHIKHAR 2026 Quiz Night (IIT Mandi residential program)."""

TOPICS = ["Tech", "Science", "General Knowledge", "Entrepreneurship"]

QUESTIONS = {
    "Tech": [
        dict(
            q="Which company's research team published the 2017 paper “Attention Is All You Need,” introducing the Transformer architecture behind modern AI models?",
            options=["Google", "OpenAI", "Meta", "Microsoft"],
            answer=0,
            fact="The Transformer architecture now powers almost every large language model, including GPT and Gemini.",
        ),
        dict(
            q="What does the acronym API stand for?",
            options=["Application Programming Interface", "Advanced Program Instruction", "Automated Process Integration", "Application Process Index"],
            answer=0,
            fact="APIs are the contracts that let different software systems talk to each other.",
        ),
        dict(
            q="Which organisation built and operates India's Unified Payments Interface (UPI)?",
            options=["NPCI (National Payments Corporation of India)", "RBI", "SBI", "Paytm"],
            answer=0,
            fact="UPI processes over 15 billion transactions a month, making it the largest real-time payments system in the world.",
        ),
        dict(
            q="Which programming language is the primary choice for native iOS app development today?",
            options=["Swift", "Kotlin", "Java", "Dart"],
            answer=0,
            fact="Swift was introduced by Apple in 2014 to replace Objective-C.",
        ),
        dict(
            q="Which of the following is a distributed version control system used by almost every software team?",
            options=["Git", "Jira", "Slack", "Figma"],
            answer=0,
            fact="Git was created by Linus Torvalds in 2005 — the same person who created Linux.",
        ),
        dict(
            q="In “ChatGPT,” what does GPT stand for?",
            options=["Generative Pre-trained Transformer", "General Purpose Text", "Graphic Processing Tool", "Global Programming Terminal"],
            answer=0,
            fact="The ‘pre-trained’ part means the model learns from huge datasets before being fine-tuned for chat.",
        ),
        dict(
            q="Which Indian IT company was the first to cross a market capitalisation of $100 billion?",
            options=["Tata Consultancy Services (TCS)", "Infosys", "Wipro", "HCL Technologies"],
            answer=0,
            fact="TCS crossed the $100 billion mark in 2021, cementing India's place in the global tech economy.",
        ),
        dict(
            q="Cloud computing fundamentally relies on which of these?",
            options=["Remote servers accessed over the internet", "Only local hard drives", "Physical mainframes exclusively", "Fax networks"],
            answer=0,
            fact="‘The cloud’ is really just someone else's data centre, connected to you over the internet.",
        ),
        dict(
            q="Which language is primarily used to style the layout and appearance of web pages?",
            options=["CSS", "HTML", "Python", "SQL"],
            answer=0,
            fact="CSS stands for Cascading Style Sheets — HTML gives a page structure, CSS gives it style.",
        ),
        dict(
            q="Who co-founded Infosys, one of India's pioneering IT services companies?",
            options=["N. R. Narayana Murthy", "Azim Premji", "Ratan Tata", "Sundar Pichai"],
            answer=0,
            fact="Infosys was founded in 1981 with a starting capital of just ₹10,000.",
        ),
    ],
    "Science": [
        dict(
            q="Which organelle is known as the “powerhouse of the cell”?",
            options=["Mitochondria", "Nucleus", "Ribosome", "Golgi body"],
            answer=0,
            fact="Mitochondria generate ATP, the energy currency that powers almost every process in the cell.",
        ),
        dict(
            q="What is the approximate speed of light in a vacuum?",
            options=["3 × 10⁸ m/s", "3 × 10⁶ m/s", "3 × 10⁴ m/s", "3 × 10³ m/s"],
            answer=0,
            fact="Light takes about 8 minutes to travel from the Sun to the Earth at this speed.",
        ),
        dict(
            q="Which Indian scientist is popularly known as the “Missile Man of India” and later became President?",
            options=["A. P. J. Abdul Kalam", "C. V. Raman", "Homi J. Bhabha", "Vikram Sarabhai"],
            answer=0,
            fact="Dr. Kalam played a key role in India's Integrated Guided Missile Development Programme before becoming the 11th President of India.",
        ),
        dict(
            q="Which gas do plants primarily absorb from the atmosphere during photosynthesis?",
            options=["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"],
            answer=0,
            fact="Plants use CO₂, water, and sunlight to produce glucose and release oxygen as a by-product.",
        ),
        dict(
            q="Which Indian space agency successfully tested the country's first Reusable Launch Vehicle Technology Demonstrator?",
            options=["ISRO", "NASA", "DRDO", "BARC"],
            answer=0,
            fact="ISRO's RLV programme is a step toward building low-cost, reusable space launch systems, similar in spirit to SpaceX's reusable rockets.",
        ),
        dict(
            q="What is the SI unit of electric current?",
            options=["Ampere", "Volt", "Ohm", "Watt"],
            answer=0,
            fact="It's named after French physicist André-Marie Ampère, a pioneer of electromagnetism.",
        ),
        dict(
            q="Which planet in our solar system is known as the “Red Planet”?",
            options=["Mars", "Venus", "Jupiter", "Saturn"],
            answer=0,
            fact="Mars appears red because its surface is covered in iron oxide — essentially, rust.",
        ),
        dict(
            q="Chandrayaan-3 made history in 2023 by landing near which region of the Moon?",
            options=["The lunar South Pole", "The lunar North Pole", "The lunar equator", "The far side centre"],
            answer=0,
            fact="India became the first country ever to land a spacecraft near the Moon's South Pole.",
        ),
        dict(
            q="What does DNA stand for?",
            options=["Deoxyribonucleic Acid", "Dioxyribo Nucleic Acid", "Deoxyribose Nucleic Assembly", "Dual Nucleic Acid"],
            answer=0,
            fact="DNA carries the genetic instructions for the growth, development, and reproduction of all known living organisms.",
        ),
        dict(
            q="Who proposed the theory of general relativity?",
            options=["Albert Einstein", "Isaac Newton", "Niels Bohr", "Max Planck"],
            answer=0,
            fact="Published in 1915, general relativity redefined gravity as the curvature of spacetime.",
        ),
    ],
    "General Knowledge": [
        dict(
            q="What is the capital of Himachal Pradesh, the state that hosts the IIT Mandi campus?",
            options=["Shimla", "Manali", "Dharamshala", "Kullu"],
            answer=0,
            fact="Shimla also served as the summer capital of British India.",
        ),
        dict(
            q="The IIT Mandi campus sits in which valley in Himachal Pradesh?",
            options=["Kamand Valley", "Kangra Valley", "Kullu Valley", "Spiti Valley"],
            answer=0,
            fact="At around 1,000 metres elevation, Kamand Valley gives IIT Mandi its cool, green campus setting.",
        ),
        dict(
            q="Who is regarded as the “Father of the Nation” in India?",
            options=["Mahatma Gandhi", "Jawaharlal Nehru", "Sardar Vallabhbhai Patel", "Dr. B. R. Ambedkar"],
            answer=0,
            fact="Gandhi led India's non-violent independence movement against British colonial rule.",
        ),
        dict(
            q="Which is the longest river in India?",
            options=["Ganga", "Godavari", "Yamuna", "Brahmaputra"],
            answer=0,
            fact="The Ganga flows for about 2,525 km and supports one of the most densely populated river basins on Earth.",
        ),
        dict(
            q="On which date did the Constitution of India come into effect?",
            options=["26 January 1950", "15 August 1947", "26 November 1949", "2 October 1950"],
            answer=0,
            fact="This day is celebrated every year as Republic Day.",
        ),
        dict(
            q="Which Indian state is traditionally known as the “Land of Five Rivers”?",
            options=["Punjab", "Haryana", "Rajasthan", "Gujarat"],
            answer=0,
            fact="‘Punjab’ literally derives from Persian words meaning ‘five waters,’ referring to five rivers of the Indus system.",
        ),
        dict(
            q="Who wrote “Jana Gana Mana,” the national anthem of India?",
            options=["Rabindranath Tagore", "Bankim Chandra Chatterjee", "Sarojini Naidu", "Muhammad Iqbal"],
            answer=0,
            fact="Tagore, a Nobel laureate in Literature, also wrote Bangladesh's national anthem.",
        ),
        dict(
            q="The Sun Temple at Konark, a UNESCO World Heritage Site, is located in which state?",
            options=["Odisha", "Tamil Nadu", "Karnataka", "West Bengal"],
            answer=0,
            fact="The temple is designed as a giant stone chariot with intricately carved wheels.",
        ),
        dict(
            q="Which is the smallest Indian state by area?",
            options=["Goa", "Sikkim", "Tripura", "Nagaland"],
            answer=0,
            fact="Despite its small size, Goa is one of India's most visited states thanks to its coastline.",
        ),
        dict(
            q="Which festival is widely known as India's “Festival of Lights”?",
            options=["Diwali", "Holi", "Navratri", "Baisakhi"],
            answer=0,
            fact="Diwali marks the symbolic victory of light over darkness and is celebrated across most Indian communities.",
        ),
    ],
    "Entrepreneurship": [
        dict(
            q="In startup terminology, what does MVP stand for?",
            options=["Minimum Viable Product", "Most Valuable Player", "Maximum Value Proposition", "Market Validation Process"],
            answer=0,
            fact="An MVP has just enough features to let a team test an idea with real users quickly and cheaply.",
        ),
        dict(
            q="What term describes a privately held startup valued at over $1 billion?",
            options=["Unicorn", "Dragon", "Phoenix", "Gazelle"],
            answer=0,
            fact="India has produced over 100 unicorns, the third-highest number of any country in the world.",
        ),
        dict(
            q="Who co-founded Flipkart, one of India's largest e-commerce companies?",
            options=["Sachin Bansal and Binny Bansal", "Ritesh Agarwal", "Deepinder Goyal", "Byju Raveendran"],
            answer=0,
            fact="Flipkart was founded in 2007 and was later acquired by Walmart in 2018 in one of India's largest e-commerce deals.",
        ),
        dict(
            q="What does the term B2B mean in business?",
            options=["Business to Business", "Business to Buyer", "Brand to Business", "Buy to Build"],
            answer=0,
            fact="B2B companies sell products or services to other businesses rather than directly to individual consumers.",
        ),
        dict(
            q="Which Government of India initiative, launched in 2016, supports startups with funding, tax benefits, and mentorship?",
            options=["Startup India", "Digital India", "Skill India", "Make in India"],
            answer=0,
            fact="Startup India has helped recognise over 1 lakh startups for tax and compliance benefits since its launch.",
        ),
        dict(
            q="What does “bootstrapping” mean in entrepreneurship?",
            options=["Building a business using personal savings without external funding", "Taking a large bank loan to start a company", "Selling equity to VCs immediately", "Filing for an IPO in the first year"],
            answer=0,
            fact="Many well-known companies, including Zoho and Zerodha, were built by bootstrapping rather than raising venture capital.",
        ),
        dict(
            q="Who founded Zerodha, India's largest stockbroker by active client base?",
            options=["Nithin Kamath", "Falguni Nayar", "Vijay Shekhar Sharma", "Byju Raveendran"],
            answer=0,
            fact="Zerodha was built without taking any external venture capital funding.",
        ),
        dict(
            q="In startup funding, what does VC stand for?",
            options=["Venture Capital", "Value Creation", "Virtual Currency", "Vendor Contract"],
            answer=0,
            fact="VCs invest in early-stage, high-growth-potential startups in exchange for equity.",
        ),
        dict(
            q="Which entrepreneur founded the beauty and fashion company Nykaa and took it public in a landmark 2021 IPO?",
            options=["Falguni Nayar", "Kiran Mazumdar-Shaw", "Vandana Luthra", "Radhika Gupta"],
            answer=0,
            fact="Falguni Nayar founded Nykaa at age 50 after a long career in investment banking, and became one of India's few self-made women billionaires.",
        ),
        dict(
            q="What is a “pitch deck” used for in the startup world?",
            options=["A short presentation used to explain a business idea to investors", "A legal contract between co-founders", "A financial audit report", "A product user manual"],
            answer=0,
            fact="A strong pitch deck typically covers the problem, solution, market size, business model, and team in 10-15 slides.",
        ),
    ],
}
