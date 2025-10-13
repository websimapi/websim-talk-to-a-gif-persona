import { jsxDEV } from "react/jsx-dev-runtime";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile } from "remotion";
import { Gif } from "@remotion/gif";
const GifComposition = ({ persona, text, audioUrl, volumes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const volume = volumes[frame] ?? 0;
  const playbackRate = 0.2 + volume * 1.8;
  return /* @__PURE__ */ jsxDEV(AbsoluteFill, { style: { backgroundColor: "#1a1a1a", justifyContent: "center", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxDEV(Audio, { src: audioUrl }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 18,
      columnNumber: 13
    }),
    /* @__PURE__ */ jsxDEV(AbsoluteFill, { style: {
      justifyContent: "center",
      alignItems: "center",
      padding: "40px",
      gap: "30px"
    }, children: [
      /* @__PURE__ */ jsxDEV("div", { style: {
        width: 400,
        height: 400,
        borderRadius: "8px",
        overflow: "hidden",
        border: "4px solid #4a90e2"
      }, children: /* @__PURE__ */ jsxDEV(
        Gif,
        {
          src: persona.path,
          fit: "cover",
          playbackRate,
          style: { width: "100%", height: "100%" }
        },
        void 0,
        false,
        {
          fileName: "<stdin>",
          lineNumber: 33,
          columnNumber: 21
        }
      ) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 26,
        columnNumber: 17
      }),
      /* @__PURE__ */ jsxDEV("div", { style: {
        fontSize: 48,
        fontWeight: "bold",
        textAlign: "center",
        color: "white",
        lineHeight: 1.3
      }, children: text }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 40,
        columnNumber: 17
      })
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 20,
      columnNumber: 13
    })
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 17,
    columnNumber: 9
  });
};
export {
  GifComposition
};
