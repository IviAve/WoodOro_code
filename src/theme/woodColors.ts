
export type WoodColor =
  | "oak"
  | "honey"
  | "walnut"
  | "mahogany"
  | "ebony"
  | "chestnut"
  | "redOak"
  | "cherry"
  | "smokedOak"
  | "darkWalnut";

export type WoodPalette = {
  edge: string;
  middle: string;
  light: string;
  highlight: string;
};

export const WOOD_COLORS: Record<WoodColor, WoodPalette> = {
  oak: {
    edge: "#967044",
    middle: "#D6B47E",
    light: "#E8CCA0",
    highlight: "#FFF4D9",
  },

  honey: {
    edge: "#815021",
    middle: "#BD813C",
    light: "#DEA85F",
    highlight: "#F9D69A",
  },

  walnut: {
    edge: "#432719",
    middle: "#75462C",
    light: "#A36B43",
    highlight: "#D6A16D",
  },

  mahogany: {
    edge: "#54251F",
    middle: "#873D32",
    light: "#B65C49",
    highlight: "#E69A79",
  },

  ebony: {
    edge: "#211813",
    middle: "#38271F",
    light: "#594034",
    highlight: "#967054",
  },

  chestnut: {
    edge: "#65351F",
    middle: "#A65E32",
    light: "#C47B49",
    highlight: "#E8AD79",
  },

  redOak: {
    edge: "#754126",
    middle: "#B77A45",
    light: "#D49A60",
    highlight: "#F3C995",
  },

  cherry: {
    edge: "#642923",
    middle: "#A94F46",
    light: "#CC7163",
    highlight: "#F0A18C",
  },

  smokedOak: {
    edge: "#38291F",
    middle: "#70503C",
    light: "#987253",
    highlight: "#C5A17B",
  },

  darkWalnut: {
    edge: "#301D15",
    middle: "#583626",
    light: "#80543A",
    highlight: "#B3835D",
  },
};

export const getWoodPalette = (color: WoodColor): WoodPalette =>
  WOOD_COLORS[color];
