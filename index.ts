/// <reference path="../../dist/index.d.ts" />

import * as mnc from "monaco-editor"
import kpaDeclaration from "../../dist/index.d.ts" with { type: "text" }
import chartDeclaration from "../../src/shared/chartTypes.d.ts" with { type: "text" }


(window as any).MonacoEnvironment = {
  getWorkerUrl: () => new URL("./ts.worker.js", import.meta.url).href
};

const link = document.createElement("link");
link.href = new URL("./index.css", import.meta.url).href
link.rel = "stylesheet";
document.head.appendChild(link);

KPA.hack("monaco", [], [], () => {
    class JSEditor extends Z<"div"> implements IJSEditor {
        editor: mnc.editor.IStandaloneCodeEditor;
        constructor() {
            super("div");
            this.css("height", "20em")
            this.editor = mnc.editor.create(this.element, {
                value: "",
                language: "typescript",
                theme: "vs-dark",
                automaticLayout: true
            });
        }
        getValue(): string {
            return this.editor.getValue();
        }
        setValue(value: string): void {
            this.editor.setValue(value);
        }
        
    }
    const code = kpaDeclaration + "\n" + chartDeclaration;
    mnc.languages.typescript.typescriptDefaults.addExtraLib(
        code
    );
    console.log(code)
    mnc.languages.typescript.typescriptDefaults.setCompilerOptions({
        target: mnc.languages.typescript.ScriptTarget.ES2020,
        allowNonTsExtensions: true,
        moduleResolution: mnc.languages.typescript.ModuleResolutionKind.NodeJs,
        module: mnc.languages.typescript.ModuleKind.CommonJS,
        noEmit: true,
        allowJs: true,
        typeRoots: ["node_modules/@types"]
    });
    KPA.hackClass(JSEditor);
})
