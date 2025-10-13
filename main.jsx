import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { Player } from "@websim/remotion/player";
import { GifComposition } from "./composition.jsx";
const personas = [
  { name: "Adrena", path: "/adrena.gif" },
  { name: "Cat", path: "/cat.gif" },
  { name: "Demon", path: "/demon.gif" },
  { name: "Fry", path: "/fry.gif" },
  { name: "Genkies", path: "/genkies.gif" },
  { name: "General", path: "/general.gif" },
  { name: "Grandmother", path: "/grandmother.gif" },
  { name: "Jeff", path: "/jeff.gif" },
  { name: "Ork", path: "/ork.gif" },
  { name: "Robot", path: "/robot.gif" },
  { name: "Rylo", path: "/rylo.gif" },
  { name: "Wolf", path: "/wolf.gif" }
];
const App = () => {
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [text, setText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoProps, setVideoProps] = useState(null);
  const analyzeAudio = async (audioBlob) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    const pcmData = audioBuffer.getChannelData(0);
    const sampleRate = audioBuffer.sampleRate;
    const fps = 30;
    const frameDurationInSamples = sampleRate / fps;
    const numFrames = Math.floor(audioBuffer.duration * fps);
    const volumes = [];
    for (let i = 0; i < numFrames; i++) {
      const start = Math.floor(i * frameDurationInSamples);
      const end = Math.floor((i + 1) * frameDurationInSamples);
      let sumSquares = 0;
      for (let j = start; j < end; j++) {
        sumSquares += pcmData[j] * pcmData[j];
      }
      const rms = Math.sqrt(sumSquares / (end - start));
      volumes.push(Math.min(1, rms * 5));
    }
    return { volumes, durationInFrames: numFrames };
  };
  const fetchWithRetry = async (url, retries = 3, delay = 500) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url);
        if (response.ok) {
          return response;
        }
        console.warn(`Fetch attempt ${i + 1} failed with status: ${response.status}`);
      } catch (error) {
        console.warn(`Fetch attempt ${i + 1} failed with error:`, error);
      }
      if (i < retries - 1) {
        await new Promise((res) => setTimeout(res, delay * (i + 1)));
      }
    }
    throw new Error(`Failed to fetch ${url} after ${retries} attempts.`);
  };
  const handleGenerate = useCallback(async () => {
    if (!selectedPersona || !text.trim() || isGenerating) {
      return;
    }
    setIsGenerating(true);
    setVideoProps(null);
    try {
      const payload = {
        tts: true,
        description: text
      };
      const audioUrl = await window.websim.generate_asset("generated.mp3", payload);
      const response = await fetchWithRetry(audioUrl);
      const audioBlob = await response.blob();
      const { volumes, durationInFrames } = await analyzeAudio(audioBlob);
      setVideoProps({
        persona: selectedPersona,
        text,
        audioUrl,
        volumes,
        durationInFrames
      });
    } catch (error) {
      console.error("Failed to generate video:", error);
      alert("Failed to generate video. Please check the console for details and try again.");
    } finally {
      setIsGenerating(false);
    }
  }, [selectedPersona, text, isGenerating]);
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("header", { children: /* @__PURE__ */ jsxDEV("h1", { children: "Talk to a GIF Persona" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 106,
      columnNumber: 21
    }) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 106,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV("main", { children: [
      /* @__PURE__ */ jsxDEV("div", { id: "video-container", children: videoProps ? /* @__PURE__ */ jsxDEV(
        Player,
        {
          component: GifComposition,
          durationInFrames: videoProps.durationInFrames,
          compositionWidth: 540,
          compositionHeight: 960,
          fps: 30,
          controls: true,
          loop: true,
          autoplay: true,
          inputProps: videoProps,
          style: { width: "100%", maxWidth: "400px" }
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 110,
          columnNumber: 25
        }
      ) : /* @__PURE__ */ jsxDEV("div", { id: "video-placeholder", children: isGenerating ? "Generating..." : "Video will appear here" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 123,
        columnNumber: 25
      }) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 108,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("div", { id: "controls-container", children: [
        /* @__PURE__ */ jsxDEV("div", { id: "persona-selector-container", children: [
          /* @__PURE__ */ jsxDEV("h3", { children: "Choose a Persona" }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 130,
            columnNumber: 25
          }),
          /* @__PURE__ */ jsxDEV("div", { id: "persona-selector", children: personas.map((p) => /* @__PURE__ */ jsxDEV(
            "div",
            {
              className: `persona-option ${selectedPersona?.name === p.name ? "selected" : ""}`,
              onClick: () => setSelectedPersona(p),
              children: /* @__PURE__ */ jsxDEV("img", { src: p.path, alt: p.name }, void 0, false, {
                fileName: "<stdin>",
                lineNumber: 138,
                columnNumber: 37
              })
            },
            p.name,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 133,
              columnNumber: 33
            }
          )) }, void 0, false, {
            fileName: "<stdin>",
            lineNumber: 131,
            columnNumber: 25
          })
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 129,
          columnNumber: 21
        }),
        /* @__PURE__ */ jsxDEV("div", { id: "controls", children: [
          /* @__PURE__ */ jsxDEV(
            "textarea",
            {
              id: "tts-text",
              rows: "4",
              placeholder: "Type something for the persona to say...",
              value: text,
              onChange: (e) => setText(e.target.value),
              disabled: isGenerating
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 144,
              columnNumber: 25
            }
          ),
          /* @__PURE__ */ jsxDEV(
            "button",
            {
              id: "generate-button",
              onClick: handleGenerate,
              disabled: isGenerating || !selectedPersona || !text.trim(),
              children: isGenerating ? "Generating..." : "Generate Video"
            },
            void 0,
            false,
            {
              fileName: "<stdin>",
              lineNumber: 152,
              columnNumber: 25
            }
          )
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 143,
          columnNumber: 21
        })
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 128,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 107,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 105,
    columnNumber: 9
  });
};
createRoot(document.getElementById("app")).render(/* @__PURE__ */ jsxDEV(App, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 166,
  columnNumber: 51
}));
