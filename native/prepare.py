from pathlib import Path
import shutil
base=Path('android/app/src/main')
java=base/'java/com/panel/reader'
shutil.copy('native/PanelUpdater.java',java/'PanelUpdater.java')
p=java/'MainActivity.java'
s=p.read_text(); s=s if 'registerPlugin(PanelUpdater.class)' in s else s.replace('extends BridgeActivity {','extends BridgeActivity {\n    @Override public void onCreate(android.os.Bundle state) {\n        registerPlugin(PanelUpdater.class);\n        super.onCreate(state);\n    }');p.write_text(s)
p=base/'AndroidManifest.xml';s=p.read_text();s=s if 'android.permission.REQUEST_INSTALL_PACKAGES' in s else s.replace('<application','<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <application',1);p.write_text(s)
p=base/'res/xml/file_paths.xml';s=p.read_text();s=s if 'name="panel_updates"' in s else s.replace('</paths>','<cache-path name="panel_updates" path="updates/" />\n</paths>');p.write_text(s)
shutil.copy('native/UpdateReceiver.java',java/'UpdateReceiver.java')
p=base/'AndroidManifest.xml';s=p.read_text();s=s if 'android:name=".UpdateReceiver"' in s else s.replace('</application>','<receiver android:name=".UpdateReceiver" android:exported="false" />\n    </application>');p.write_text(s)
shutil.copy('native/PanelFiles.java',java/'PanelFiles.java')
p=java/'MainActivity.java';s=p.read_text();s=s if 'registerPlugin(PanelFiles.class)' in s else s.replace('registerPlugin(PanelUpdater.class);','registerPlugin(PanelUpdater.class);\n        registerPlugin(PanelFiles.class);');p.write_text(s)
