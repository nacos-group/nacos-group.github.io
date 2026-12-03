// global.d.ts 文件中
interface Window {
    gUid: string;
    dataLayer?: any;
    aes?: any;
    AESPluginEvent?: any;
}
interface PerformanceEntry {
    type?: any;
}
interface GlobalThis {
    gUid: string;
}
