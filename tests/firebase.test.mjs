import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = await readFile(new URL("../src/lib/firebase.ts", import.meta.url), "utf8");
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const helperSource = await readFile(
  new URL("../src/lib/firebase-config.functions.ts", import.meta.url),
  "utf8",
);
const helperJavascript = ts.transpileModule(helperSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;

const required = ["API_KEY", "AUTH_DOMAIN", "PROJECT_ID", "STORAGE_BUCKET", "MESSAGING_SENDER_ID"];

function makeEnv(development) {
  const prefix = development ? "DEV" : "PROD";
  return {
    DEV: development,
    ...Object.fromEntries(required.map((key) => [`VITE_FIREBASE_${prefix}_${key}`, ` ${key} `])),
  };
}

function createLoader(env, existingApps = [], browser = false) {
  const apps = [...existingApps];
  const context = vm.createContext(browser ? { window: {} } : {});
  const services = {
    "firebase/app": {
      getApps: () => apps,
      getApp: (name) => {
        const app = apps.find((item) => item.name === name);
        assert.ok(app, `No app named ${name}`);
        return app;
      },
      initializeApp: (options, name) => {
        assert.ok(!apps.some((item) => item.name === name), `Duplicate app ${name}`);
        const app = { name, options };
        apps.push(app);
        return app;
      },
    },
    "firebase/analytics": {
      isSupported: async () => true,
      getAnalytics: (app) => ({ app }),
    },
    "firebase/auth": { getAuth: (app) => ({ app }) },
    "firebase/firestore": { getFirestore: (app) => ({ app }) },
    "firebase/storage": { getStorage: (app) => ({ app }) },
  };

  async function load() {
    const module = new vm.SourceTextModule(javascript, {
      context,
      initializeImportMeta: (meta) => {
        meta.env = env;
      },
    });
    await module.link((specifier) => {
      const exports = services[specifier];
      assert.ok(exports, `Unexpected import ${specifier}`);
      return new vm.SyntheticModule(
        Object.keys(exports),
        function () {
          for (const [name, value] of Object.entries(exports)) this.setExport(name, value);
        },
        { context },
      );
    });
    await module.evaluate();
    return module.namespace;
  }
  return { load, apps };
}

for (const development of [true, false]) {
  const prefix = development ? "DEV" : "PROD";
  const name = `surau-display-${development ? "development" : "production"}`;

  test(`${prefix}: trims configuration and reuses only the named app`, async () => {
    const env = {
      ...makeEnv(development),
      [`VITE_FIREBASE_${prefix}_APP_ID`]: " app-id ",
      [`VITE_FIREBASE_${prefix}_MEASUREMENT_ID`]: " measurement-id ",
    };
    const loader = createLoader(env, [{ name: "qurban-stats" }], true);
    const first = await loader.load();
    const second = await loader.load();
    assert.equal(first.firebaseApp.name, name);
    assert.equal(first.firebaseApp, first.app);
    assert.equal(first.firebaseApp, second.firebaseApp);
    assert.equal(loader.apps.length, 2);
    assert.deepEqual(
      { ...first.firebaseConfig },
      {
        apiKey: "API_KEY",
        authDomain: "AUTH_DOMAIN",
        projectId: "PROJECT_ID",
        storageBucket: "STORAGE_BUCKET",
        messagingSenderId: "MESSAGING_SENDER_ID",
        appId: "app-id",
        measurementId: "measurement-id",
      },
    );
    assert.equal(first.auth.app, first.app);
    assert.equal(first.db.app, first.app);
    assert.equal(first.storage.app, first.app);
    assert.equal((await first.getFirebase()).app, first.app);
    assert.equal((await first.analytics).app, first.app);
  });

  test(`${prefix}: omits blank optional values and disables analytics without app ID`, async () => {
    const env = {
      ...makeEnv(development),
      [`VITE_FIREBASE_${prefix}_APP_ID`]: " ",
      [`VITE_FIREBASE_${prefix}_MEASUREMENT_ID`]: " ",
    };
    const result = await createLoader(env, [], true).load();
    assert.equal("appId" in result.firebaseConfig, false);
    assert.equal("measurementId" in result.firebaseConfig, false);
    assert.equal(result.analytics, null);
  });

  for (const key of required) {
    test(`${prefix}: rejects missing or blank ${key}`, async () => {
      const variable = `VITE_FIREBASE_${prefix}_${key}`;
      for (const value of [undefined, "  "]) {
        const env = { ...makeEnv(development), [variable]: value };
        await assert.rejects(createLoader(env).load(), (error) => {
          assert.match(error.message, new RegExp(variable));
          assert.match(error.message, /\.env\.local/);
          assert.match(error.message, /deployment environment settings/);
          return true;
        });
      }
    });
  }
}

test("configuration helpers return the selected Firebase configuration", async () => {
  const firebase = await createLoader(makeEnv(false)).load();
  const context = vm.createContext({});
  const module = new vm.SourceTextModule(helperJavascript, { context });
  await module.link((specifier) => {
    assert.equal(specifier, "./firebase");
    return new vm.SyntheticModule(
      ["firebaseConfig"],
      function () {
        this.setExport("firebaseConfig", firebase.firebaseConfig);
      },
      { context },
    );
  });
  await module.evaluate();
  assert.equal(await module.namespace.getFirebaseConfig(), firebase.firebaseConfig);
  assert.equal(await module.namespace.getFirebaseApiKey(), "API_KEY");
});
