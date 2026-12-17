// import axios from "axios";

// export async function callLLM(prompt) {
//   const response = await axios.post("http://localhost:11434/api/generate", {
//     model: "llama3",
//     prompt,
//     stream: false,
//     options: {
//       temperature: 0.3
//     }
//   });

//   return response.data.response;
// }

// import axios from "axios";

// export async function callLLM(prompt) {
//   try {
//     console.log("📡 Sending request to Ollama...");

//     const response = await axios.post(
//       "http://localhost:11434/api/generate",
//       {
//         model: "llama3",
//         prompt: prompt,
//         stream: false,
//         format: "json", // 🔥 FORCE JSON MODE
//         options: {
//           temperature: 0.2,
//           top_p: 0.8,
//           num_predict: 4096
//         }
//       },
//       {
//         timeout: 1000 * 120
//       }
//     );

//     console.log("📩 Response received from Ollama");

//     return response.data.response;
//   } catch (error) {
//     console.log("❌ Ollama API Error:", error.message);
//     return null;
//   }
// }




import axios from "axios";

export async function callLLM(prompt) {
  try {
    console.log("🚀 Sending request to Ollama...");

    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "qwen2.5:7b",   // changed model
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.4,
          num_predict: 5000
        }
      }
    );

    return response.data.response;

  } catch (err) {
    console.error("❌ LLM Error:", err.message);
    return null;
  }
}

// import axios from "axios";

// export async function callLLM(prompt) {
//   const response = await axios.post(
//     "http://localhost:11434/api/generate",
//     {
//       model: "llama3.1:8b",
//       prompt,
//       stream: false,
//       options: {
//         temperature: 0.4,
//         num_predict: 5000
//       }
//     }
//   );

//   return response.data.response;
// }