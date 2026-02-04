export function isIOS() {
    return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function isInAppBrowser() {
    const ua = navigator.userAgent || navigator.vendor;
    return /FBAN|FBAV|Zalo|Instagram|Line/i.test(ua);
}
