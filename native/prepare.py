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
shutil.copy('native/PanelIcons.java',java/'PanelIcons.java')
p=java/'MainActivity.java';s=p.read_text();s=s if 'registerPlugin(PanelIcons.class)' in s else s.replace('registerPlugin(PanelFiles.class);','registerPlugin(PanelFiles.class);\n        registerPlugin(PanelIcons.class);');p.write_text(s)
import xml.etree.ElementTree as ET
ns='http://schemas.android.com/apk/res/android'; ET.register_namespace('android',ns)
a=lambda k:'{'+ns+'}'+k
p=base/'AndroidManifest.xml';tree=ET.parse(p);app=tree.getroot().find('application')
activity=next(x for x in app.findall('activity') if x.get(a('name'),'').endswith('MainActivity'))
for f in list(activity.findall('intent-filter')):
    if any(x.get(a('name'))=='android.intent.category.LAUNCHER' for x in f.findall('category')): activity.remove(f)
colors={'Original':None,'Midnight':('#111216','#c9e78b'),'Crimson':('#30121c','#ff9cae'),'Cosmic':('#19132e','#c6a5ff'),'Ocean':('#142b3e','#80d9ff')}
draw=base/'res/drawable';draw.mkdir(exist_ok=True)
for name,palette in colors.items():
    alias='.Launcher'+name
    if any(x.get(a('name'))==alias for x in app.findall('activity-alias')): continue
    icon=app.get(a('icon'),'@mipmap/ic_launcher')
    if palette:
        bg,fg=palette; key='panel_icon_'+name.lower();icon='@drawable/'+key
        (draw/(key+'.xml')).write_text(f'<vector xmlns:android="{ns}" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="{bg}" android:pathData="M0,0H108V108H0Z"/><path android:strokeColor="{fg}" android:strokeWidth="5" android:fillColor="#00000000" android:pathData="M28,28H80V80H28Z M42,69V41H65V56H42"/></vector>')
    x=ET.SubElement(app,'activity-alias',{a('name'):alias,a('targetActivity'):activity.get(a('name')),a('enabled'):'true' if name=='Original' else 'false',a('exported'):'true',a('icon'):icon,a('label'):'PANEL Beta'})
    f=ET.SubElement(x,'intent-filter');ET.SubElement(f,'action',{a('name'):'android.intent.action.MAIN'});ET.SubElement(f,'category',{a('name'):'android.intent.category.LAUNCHER'})
tree.write(p,encoding='utf-8',xml_declaration=True)
shutil.copy('native/PanelDevice.java',java/'PanelDevice.java')
p=java/'MainActivity.java';s=p.read_text();s=s if 'registerPlugin(PanelDevice.class)' in s else s.replace('registerPlugin(PanelFiles.class);','registerPlugin(PanelFiles.class);\n        registerPlugin(PanelDevice.class);');p.write_text(s)
shutil.copy('native/PanelOnline.java',java/'PanelOnline.java')
p=java/'MainActivity.java';s=p.read_text();s=s if 'registerPlugin(PanelOnline.class)' in s else s.replace('registerPlugin(PanelFiles.class);','registerPlugin(PanelFiles.class);\n        registerPlugin(PanelOnline.class);');p.write_text(s)
