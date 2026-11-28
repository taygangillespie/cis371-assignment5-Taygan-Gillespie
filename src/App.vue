<template>
  <div>
    <div v-if="!beverageStore.user">
      <button @click="withGoogle">
        Sign in with Google
      </button>
    </div>
  <div v-else>
      <p>
        Signed in as:
        {{ beverageStore.user.displayName || beverageStore.user.email }}
      </p>
  <button @click="logout">
        Sign out
      </button>
    </div>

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
    <ul>
      <li>
        <template v-for="temp in temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="base in bases" :key="base.id">
          <label>
            <input
            type="radio"
            name="base"
            :id="base.id"
            :value="base"
            v-model="beverageStore.currentBase"
            />
            {{ base.name}}
          </label>
        </template>
      </li>
      </ul>
      <ul>
        <li>
          <template v-for="syrup in syrups" :key="syrup.id">
            <label>
              <input
                type="radio"
                name="syrup"
                :id="syrup.id"
                :value="syrup"
                v-model="beverageStore.currentSyrup"
              />
              {{ syrup.name }}
            </label>
          </template>
        </li>
      </ul>
      <ul>
        <li>
          <template v-for="creamer in creamers" :key="creamer.id">
            <label>
              <input
                type="radio"
                name="creamer"
                :id="creamer.id"
                :value="creamer"
                v-model="beverageStore.currentCreamer"
              />
              {{ creamer.name }}
            </label>
          </template>
        </li>
      </ul>
      <ul>
        <li>
          <label for="beverageName">Name: </label>
            <input
            type="text"
            id="beverageName"
            placeholder="Enter beverage name"
            v-model="beverageStore.currentName"
            />
            <button @click="makeBeverage" :disabled="!beverageStore.user"> Make Beverage </button>

            <p v-if="beverageMessage">
              {{ beverageMessage }}
            </p>
        </li>
      </ul>
      <div v-if="beverageStore.user && beverageStore.beverages.length > 0">
        <h2>Saved Beverages</h2>
        
        <div v-for="beverage in beverageStore.beverages" :key="beverage.id">
        <label>
          <input
            type="radio"
            name="savedBeverage"
            :value="beverage.id"
            :checked="beverageStore.currentBeverage?.id === beverage.id"
            @change="beverageStore.showBeverage(beverage)"
          />
        {{ beverage.name }}
        </label>
      </div>
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from "vue";
import { storeToRefs } from "pinia";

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
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}
</style>
