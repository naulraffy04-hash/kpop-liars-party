/* Tumatakbo pagkatapos ng "cap sync" (awtomatiko, galing sa package.json). Ginagawang FULL SCREEN ang Android app:
   itinatago ang status bar at navigation bar, gumagamit ng buong screen hanggang sa notch, at hindi namamatay ang screen habang naglalaro.
   Ligtas ito kahit ilang beses patakbuhin. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const javaRoot = path.join(root, "android", "app", "src", "main", "java");
function find(dir) {
  if (!fs.existsSync(dir)) return null;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { const r = find(p); if (r) return r; } else if (f.name === "MainActivity.java") return p;
  }
  return null;
}
const file = find(javaRoot);
if (!file) { console.log("patch-android: wala pang MainActivity.java, lilaktawan."); process.exit(0); }
const src = fs.readFileSync(file, "utf8");
if (src.includes("KPL_FULLSCREEN")) { console.log("patch-android: tapos na dati."); process.exit(0); }
const pkg = (src.match(/^\s*package\s+([\w.]+)\s*;/m) || [])[1];
if (!pkg) { console.error("patch-android: walang package sa MainActivity.java"); process.exit(1); }
const java = `package ${pkg};
// KPL_FULLSCREEN
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    Window w = getWindow();
    w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    w.getDecorView().setBackgroundColor(0xFF7D6A76);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams lp = w.getAttributes();
      lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
          ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
          : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      w.setAttributes(lp);
    }
    hideBars();
  }

  @Override
  public void onResume() {
    super.onResume();
    hideBars();
  }

  @Override
  public void onWindowFocusChanged(boolean hasFocus) {
    super.onWindowFocusChanged(hasFocus);
    if (hasFocus) hideBars();
  }

  @Override
  public void onDestroy() {
    super.onDestroy();
    if (isFinishing()) android.os.Process.killProcess(android.os.Process.myPid()); // Quit = talagang sarado na
  }

  private void hideBars() {
    Window w = getWindow();
    WindowCompat.setDecorFitsSystemWindows(w, false);
    WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
    if (c != null) {
      c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      c.hide(WindowInsetsCompat.Type.systemBars());
    }
  }
}
`;
fs.writeFileSync(file, java);
console.log("patch-android: full screen na ang", path.relative(root, file));
