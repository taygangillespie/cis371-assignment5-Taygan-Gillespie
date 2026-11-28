import { createPinia } from "pinia";
import piniaPluginPersistedState from "pinia-plugin-persistedstate";
import { createApp } from "vue";
import App from "./App.vue";
import "./styles/mug.scss";



import { useBeverageStore } from "./stores/beverageStore";

async function startApp() {
    const pinia = createPinia();
    pinia.use(piniaPluginPersistedState);
    const app = createApp(App);
    app.use(pinia);
    const beverageStore = useBeverageStore(pinia);

    await beverageStore.init();

    app.mount("#app");
}

startApp();

