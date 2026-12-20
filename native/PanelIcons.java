package com.panel.reader;
import android.content.ComponentName;
import android.content.pm.PackageManager;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name="PanelIcons")
public class PanelIcons extends Plugin {
 private final String[] names={"Original","Midnight","Crimson","Cosmic","Ocean"};
 private ComponentName component(String n){return new ComponentName(getContext(),getContext().getPackageName()+".Launcher"+n);}
 @PluginMethod public void get(PluginCall call){PackageManager pm=getContext().getPackageManager();String name="Original";for(String n:names)if(pm.getComponentEnabledSetting(component(n))==PackageManager.COMPONENT_ENABLED_STATE_ENABLED)name=n;JSObject o=new JSObject();o.put("name",name);call.resolve(o);}
 @PluginMethod public void set(PluginCall call){String name=call.getString("name","");if(!java.util.Arrays.asList(names).contains(name)){call.reject("Unknown icon");return;}try{PackageManager pm=getContext().getPackageManager();pm.setComponentEnabledSetting(component(name),PackageManager.COMPONENT_ENABLED_STATE_ENABLED,PackageManager.DONT_KILL_APP);for(String n:names)if(!n.equals(name))pm.setComponentEnabledSetting(component(n),PackageManager.COMPONENT_ENABLED_STATE_DISABLED,PackageManager.DONT_KILL_APP);call.resolve();}catch(Exception e){call.reject(e.toString());}}
}
