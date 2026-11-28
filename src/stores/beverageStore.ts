import type { User } from "firebase/auth";
import type {
  DocumentData,
  QueryDocumentSnapshot,
  QuerySnapshot,
} from "firebase/firestore";
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  where
} from "firebase/firestore";
import { defineStore } from "pinia";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import type {
  BaseBeverageType,
  BeverageType,
  CreamerType,
  SyrupType,
} from "../types/beverage";
let unsubscribeBeverages: (() => void) | null = null;
export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
  }),

actions: {
  async init() {
    const baseSnapshot = await getDocs(collection(db, "bases"));
    this.bases = baseSnapshot.docs.map(
      (document: QueryDocumentSnapshot<DocumentData>) => document.data() as BaseBeverageType
    );

    const creamerSnapshot = await getDocs(collection(db, "creamers"));
    this.creamers = creamerSnapshot.docs.map(
      (document: QueryDocumentSnapshot<DocumentData>) => document.data() as CreamerType
    );

    const syrupSnapshot = await getDocs(collection(db, "syrups"));
    this.syrups = syrupSnapshot.docs.map(
      (document: QueryDocumentSnapshot<DocumentData>) => document.data() as SyrupType
    );
    this.currentBase = this.bases[0] ?? null;
    this.currentCreamer = this.creamers[0] ?? null;
    this.currentSyrup = this.syrups[0] ?? null;
  },

setUser(user: User | null) {
  if (unsubscribeBeverages) {
    unsubscribeBeverages();
    unsubscribeBeverages = null;
  }

  this.user = user;
  this.beverages = [];
  this.currentBeverage = null;
  if (!user) return;
  const beverageQuery = query(
    collection(db, "beverages"),
    where("userId", "==", user.uid)
  );

  unsubscribeBeverages = onSnapshot(
    beverageQuery,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const previousId = this.currentBeverage?.id;
      this.beverages = snapshot.docs.map(
        (document: QueryDocumentSnapshot<DocumentData>) => ({
          ...document.data(),
          id: document.id,
        }) as BeverageType
      );

      this.currentBeverage =
        this.beverages.find(
          (beverage) => beverage.id === previousId
        ) ??
        this.beverages[0] ??
        null;
    },
    (err: any) => {
      console.error("Error loading beverages:", err);
    }
  );
},


  
async makeBeverage(): Promise<string> {
  if (!this.user) {
    return "No user logged in, please sign in first.";
  }

  if (
    !this.currentName.trim() ||
    !this.currentBase ||
    !this.currentCreamer ||
    !this.currentSyrup ||
    !this.currentTemp
  ) {
    return "Please complete all beverage options and the name before making a beverage.";
  }

  const beverageName = this.currentName.trim();

  const beverageId = `${beverageName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${Date.now()}`;

  const beverage: BeverageType = {
    id: beverageId,
    name: beverageName,
    temp: this.currentTemp,
    base: this.currentBase,
    creamer: this.currentCreamer,
    syrup: this.currentSyrup,
    userId: this.user.uid,
  };

  try {
    await setDoc(
      doc(db, "beverages", beverageId),
      beverage
    );

    this.currentBeverage = beverage;
    this.currentName = "";

    return `Beverage ${beverage.name} made successfully!`;
  } catch (error) {
    console.error("Error making beverage:", error);
    return "Something went wrong while making your beverage.";
  }
},


  showBeverage(beverage: BeverageType) {
    this.currentBeverage = beverage;
    this.currentTemp = beverage.temp;
    this.currentBase = beverage.base;
    this.currentCreamer = beverage.creamer;
    this.currentSyrup = beverage.syrup;
  },
},
});