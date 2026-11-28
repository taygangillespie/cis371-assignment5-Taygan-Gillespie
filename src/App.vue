
<template>
  <main class="app">
    <header class="topbar">
      <h1 class="brand">Brewery</h1>

      <div class="account">
        <template v-if="!beverageStore.user">
          <button class="button button-outline" @click="withGoogle">
            Sign in with Google
          </button>
        </template>

        <template v-else>
          <span class="user-info">
            Signed in as:
            {{ beverageStore.user.displayName || beverageStore.user.email }}
          </span>

          <button class="button button-outline" @click="logout">
            Sign out
          </button>
        </template>
      </div>
    </header>

    <p v-if="authError" class="error">
      {{ authError }}
    </p>

    <div id="beverage-container">
      <Beverage
        v-if="hasIngredients"
        :isIced="beverageStore.currentTemp === 'Cold'"
        :selectedBase="beverageStore.currentBase!"
        :selectedCreamer="beverageStore.currentCreamer!"
        :selectedSyrup="beverageStore.currentSyrup!"
      />
    </div>
    <section class="selections-panel">

      <div class="option-row">
        <h3>Temperature</h3>

        <div class="choice-list">
          <label
            v-for="temp in temps"
            :key="temp"
            class="choice"
            :class="{ selected: beverageStore.currentTemp === temp }"
          >
            <input
              type="radio"
              name="temperature"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </div>
      </div>
      <div class="option-row">
        <h3>Base</h3>

        <div class="choice-list">
          <label
            v-for="base in bases"
            :key="base.id"
            class="choice"
            :class="{ selected: beverageStore.currentBase?.id === base.id }"
          >
            <input
              type="radio"
              name="base"
              :value="base"
              v-model="beverageStore.currentBase"
            />
            {{ base.name }}
          </label>
        </div>
      </div>

      <div class="option-row">
        <h3>Syrup</h3>

        <div class="choice-list">
          <label
            v-for="syrup in syrups"
            :key="syrup.id"
            class="choice"
            :class="{ selected: beverageStore.currentSyrup?.id === syrup.id }"
          >
            <input
              type="radio"
              name="syrup"
              :value="syrup"
              v-model="beverageStore.currentSyrup"
            />
            {{ syrup.name }}
          </label>
        </div>
      </div>

      <div class="option-row">
        <h3>Creamer</h3>

        <div class="choice-list">
          <label
            v-for="creamer in creamers"
            :key="creamer.id"
            class="choice"
            :class="{ selected: beverageStore.currentCreamer?.id === creamer.id }"
          >
            <input
              type="radio"
              name="creamer"
              :value="creamer"
              v-model="beverageStore.currentCreamer"
            />
            {{ creamer.name }}
          </label>
        </div>
      </div>
      <div class="option-row name-row">
        <label for="beverageName">
          <h3>Name Your Beverage</h3>
        </label>

        <input
          type="text"
          id="beverageName"
          placeholder="Enter beverage name..."
          v-model="beverageStore.currentName"
        />
      </div>

      <button
        class="button button-primary make-button"
        @click="makeBeverage"
        :disabled="!beverageStore.user"
      >
        Make Beverage
      </button>

      <p v-if="beverageMessage" class="message">
        {{ beverageMessage }}
      </p>

      <p v-if="!beverageStore.user" class="sign-in-note">
        Sign in to save your beverages.
      </p>

    </section>
    <section
      v-if="beverageStore.user && beverageStore.beverages.length > 0"
      class="saved-section"
    >
      <div class="saved-heading">
        <h2>Saved Beverages</h2>
        <p>Select a saved beverage to view it again.</p>
      </div>

      <div class="saved-list">
        <label
          v-for="beverage in beverageStore.beverages"
          :key="beverage.id"
          class="saved-card"
          :class="{
            active: beverageStore.currentBeverage?.id === beverage.id
          }"
        >
          <input
            type="radio"
            name="savedBeverage"
            :value="beverage.id"
            :checked="beverageStore.currentBeverage?.id === beverage.id"
            @change="beverageStore.showBeverage(beverage)"
          />

          <span>{{ beverage.name }}</span>
        </label>
      </div>
    </section>
  </main>
</template>


<script setup lang="ts">
import { storeToRefs } from "pinia";
import { computed, onUnmounted, ref } from "vue";

import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";

import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";

const auth = getAuth();
const provider = new GoogleAuthProvider();

const beverageStore = useBeverageStore();

const { temps, bases, syrups, creamers } =
  storeToRefs(beverageStore);

const authError = ref("");
const beverageMessage = ref("");

const hasIngredients = computed(() => {
  return (
    beverageStore.currentBase !== null &&
    beverageStore.currentCreamer !== null &&
    beverageStore.currentSyrup !== null
  );
});

async function withGoogle() {
  authError.value = "";
  beverageMessage.value = "";

  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.error("Error signing in:", error);
    authError.value = "Unable to sign in. Please try again.";
  }
}

async function logout() {
  authError.value = "";
  beverageMessage.value = "";

  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    authError.value = "Unable to sign out. Please try again.";
  }
}

async function makeBeverage() {
  beverageMessage.value = await beverageStore.makeBeverage();
}

const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
  beverageStore.setUser(user);

  if (user) {
    authError.value = "";
  } else {
    beverageMessage.value = "";
  }
});

onUnmounted(() => {
  unsubscribeAuth();
});
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}

ul {
  list-style: none;
}

.selections-panel {
  background: #fffaf6;
  border-radius: 16px;
  padding: 25px;
  margin: 20px auto;
  box-shadow: 0 6px 20px rgba(35, 20, 12, 0.15);
}
.app {
  width: 100%;
  max-width: 1150px;
  margin: 0 auto;
}
.make-button {
  &:disabled {
    background-color: #c9b6a9;
    color: #f8f3ef;
    opacity: 0.7;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    background-color: #68402e;
  }
}
#beverage-container {
  text-align: center;
  margin: 35px auto 20px;
}
.option-row {
  display: grid;
  grid-template-columns: 230px 1fr;
  align-items: center;
  gap: 15px;
  padding: 12px 18px;
  margin-bottom: 10px;
  background: #f5ece6;
  border-radius: 13px;
}

.option-row h3 {
  font-family: Georgia, serif;
  font-size: 1.15rem;
  margin: 0;
  color: #43291d;
}
.choice-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.choice {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 145px;
  padding: 11px 16px;
  border: 1px solid #d6c8bf;
  border-radius: 30px;
  background: #fffdfb;
  color: #35251d;
  cursor: pointer;
  transition: all 0.2s ease;
}

.choice:hover {
  border-color: #956f5a;
  background: #f9eee5;
}

.choice.selected {
  background: #f8e5d5;
  border: 1.5px solid #805039;
  font-weight: 600;
}

.choice input,
.saved-card input {
  accent-color: #805039;
  width: 17px;
  height: 17px;
  cursor: pointer;
}

.name-row input {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #d6c8bf;
  border-radius: 10px;
  background: white;
}
.make-button {
  display: block;
  width: 45%;
  margin: 20px auto 0;
  padding: 14px;
  background: #805039;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.saved-section {
  background: #fffaf6;
  border-radius: 16px;
  padding: 25px;
  margin-top: 20px;
}

.saved-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.saved-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 17px;
  background: white;
  border: 1px solid #d6c8bf;
  border-radius: 12px;
  cursor: pointer;
}

.saved-card.active {
  border: 1.5px solid #805039;
  background: #f8e5d5;
  font-weight: 600;
}
</style>
