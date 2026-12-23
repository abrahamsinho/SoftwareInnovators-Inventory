const { spawn } = require("child_process");

function openBrowser(url) {
    let command;
    let args;

    if (process.platform === "win32") {
        command = "cmd.exe";
        args = ["/d", "/s", "/c", "start", "", url];
    } else if (process.platform === "darwin") {
        command = "open";
        args = [url];
    } else {
        command = "xdg-open";
        args = [url];
    }

    const browser = spawn(command, args, {
        detached: true,
        stdio: "ignore",
        windowsHide: true
    });

    browser.on("error", (error) => {
        console.error(
            "No se pudo abrir el navegador:",
            error.message
        );
    });

    browser.unref();
}

module.exports = openBrowser;
