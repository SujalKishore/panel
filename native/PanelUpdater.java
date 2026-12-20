package com.panel.reader;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.*;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name="PanelUpdater")
public class PanelUpdater extends Plugin {
    private final AtomicBoolean busy = new AtomicBoolean(false);
    private File apk() { return new File(getContext().getCacheDir(), "updates/PANEL.apk"); }
    @PluginMethod public void download(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.matches("https://github\\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/releases/download/v[0-9]+\\.[0-9]+\\.[0-9]+/PANEL\\.apk")) { call.reject("Invalid release URL"); return; }
        if (!busy.compareAndSet(false,true)) { call.reject("Download already running"); return; }
        new Thread(() -> {
            File target=apk(), temp=new File(target.getParentFile(),"PANEL.partial.apk");
            HttpURLConnection c=null;
            try {
                target.getParentFile().mkdirs(); target.delete();
                c=(HttpURLConnection)new URL(url).openConnection(); c.setConnectTimeout(20000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(true);
                if(c.getResponseCode()!=200) throw new IOException("HTTP "+c.getResponseCode());
                long total=c.getContentLengthLong(), count=0; int last=-1;
                try(InputStream in=c.getInputStream(); FileOutputStream out=new FileOutputStream(temp)) {
                    byte[] buffer=new byte[65536]; int n;
                    while((n=in.read(buffer))!=-1) { count+=n; if(count>500L*1024*1024) throw new IOException("APK too large"); out.write(buffer,0,n); int p=total>0?(int)(count*100/total):0; if(p!=last){last=p; JSObject event=new JSObject();event.put("percent",p);event.put("bytes",count);notifyListeners("progress",event);} }
                }
                if(total>0 && count!=total) throw new IOException("Incomplete download");
                android.content.pm.PackageInfo info=getContext().getPackageManager().getPackageArchiveInfo(temp.getAbsolutePath(),0);
                if(info==null || !getContext().getPackageName().equals(info.packageName)) throw new IOException("Invalid PANEL package");
                if(!temp.renameTo(target)) throw new IOException("Could not save APK");
                call.resolve();
            } catch(Exception e){temp.delete();call.reject(e.getMessage());} finally {if(c!=null)c.disconnect();busy.set(false);}
        }).start();
    }
    @PluginMethod public void install(PluginCall call) {
        if(!apk().isFile()){call.reject("Download the update first");return;}
        getActivity().runOnUiThread(() -> {
            try {
                JSObject result=new JSObject();
                if(Build.VERSION.SDK_INT>=26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
                    getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getContext().getPackageName())));
                    result.put("permissionRequired",true);call.resolve(result);return;
                }
                Uri uri=FileProvider.getUriForFile(getContext(),getContext().getPackageName()+".fileprovider",apk());
                Intent intent=new Intent(Intent.ACTION_VIEW);intent.setDataAndType(uri,"application/vnd.android.package-archive");intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                intent.setClipData(android.content.ClipData.newRawUri("PANEL update", uri));
                getActivity().startActivity(intent);result.put("permissionRequired",false);call.resolve(result);
            }catch(Exception e){call.reject(e.getMessage());}
        });
    }
}
