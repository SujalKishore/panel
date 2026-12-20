package com.panel.reader;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.app.PendingIntent;
import android.content.pm.*;
import java.security.MessageDigest;
import java.util.Arrays;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.net.*;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name="PanelUpdater")
public class PanelUpdater extends Plugin {
    private final AtomicBoolean busy = new AtomicBoolean(false);
    private File target;
    private File apk() { return target; }
    private long code(PackageInfo p) { return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode; }
    private void validate(File file) throws Exception {
        PackageManager pm=getContext().getPackageManager();
        PackageInfo incoming=pm.getPackageArchiveInfo(file.getAbsolutePath(),PackageManager.GET_SIGNATURES);
        PackageInfo current=pm.getPackageInfo(getContext().getPackageName(),PackageManager.GET_SIGNATURES);
        if(incoming==null || !current.packageName.equals(incoming.packageName)) throw new IOException("Invalid APK package");
        if(code(incoming)<=code(current)) throw new IOException("APK is not a newer version");
        if(incoming.signatures==null || !Arrays.equals(incoming.signatures,current.signatures)) throw new IOException("Signing certificate mismatch");
    }
    @PluginMethod public void download(PluginCall call) {
        String url = call.getString("url", "");
        if (!url.matches("https://github\\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/releases/download/v[0-9]+\\.[0-9]+\\.[0-9]+/PANEL\\.apk")) { call.reject("Invalid release URL"); return; }
        if (!busy.compareAndSet(false,true)) { call.reject("Download already running"); return; }
        new Thread(() -> {
            File dir=new File(getContext().getCacheDir(),"updates");
            dir.mkdirs();
            File[] old=dir.listFiles(); if(old!=null) for(File f:old) if(f.isFile()) f.delete();
            File target=new File(dir,"PANEL-"+System.currentTimeMillis()+".apk"), temp=new File(dir,"download.partial.apk");
            this.target=null;
            HttpURLConnection c=null;
            try {
                target.getParentFile().mkdirs(); target.delete();
                c=(HttpURLConnection)new URL(url).openConnection(); c.setConnectTimeout(20000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(true);
                if(c.getResponseCode()!=200) throw new IOException("HTTP "+c.getResponseCode());
                long total=c.getContentLengthLong(), count=0; int last=-1;
                if(total>0 && dir.getUsableSpace()<total*3+100L*1024*1024) throw new IOException("Insufficient internal storage for update. Free space and retry.");
                String expected=call.getString("sha256", "");
                if(!expected.matches("[a-fA-F0-9]{64}")) throw new IOException("Release checksum unavailable");
                MessageDigest digest=MessageDigest.getInstance("SHA-256");
                try(InputStream in=c.getInputStream(); FileOutputStream out=new FileOutputStream(temp)) {
                    byte[] buffer=new byte[65536]; int n;
                    while((n=in.read(buffer))!=-1) { count+=n; if(count>500L*1024*1024) throw new IOException("APK too large"); out.write(buffer,0,n); digest.update(buffer,0,n); int p=total>0?(int)(count*100/total):0; if(p!=last){last=p; JSObject event=new JSObject();event.put("percent",p);event.put("bytes",count);notifyListeners("progress",event);} }
                }
                if(total>0 && count!=total) throw new IOException("Incomplete download");
                StringBuilder hex=new StringBuilder(); for(byte x:digest.digest()) hex.append(String.format("%02x",x & 255));
                if(!expected.equalsIgnoreCase(hex.toString())) throw new IOException("APK checksum mismatch; retry download");
                if(!temp.renameTo(target)) throw new IOException("Could not save APK");
                validate(target); this.target=target;
                call.resolve();
            } catch(Exception e){temp.delete();target.delete();call.reject(e.getMessage());} finally {if(c!=null)c.disconnect();busy.set(false);}
        }).start();
    }
    @PluginMethod public void install(PluginCall call) {
        if(apk()==null || !apk().isFile()){call.reject("Download the update first");return;}
        getActivity().runOnUiThread(() -> {
            try {
                JSObject result=new JSObject();
                if(Build.VERSION.SDK_INT>=26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
                    getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getContext().getPackageName())));
                    result.put("permissionRequired",true);call.resolve(result);return;
                }
                File file=apk(); validate(file);
                PackageInstaller installer=getContext().getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams params=new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(getContext().getPackageName()); params.setSize(file.length());
                if(Build.VERSION.SDK_INT>=31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
                int id=installer.createSession(params);
                try(PackageInstaller.Session session=installer.openSession(id)) {
                    try(InputStream in=new FileInputStream(file); OutputStream out=session.openWrite("base.apk",0,file.length())) {
                        byte[] buffer=new byte[65536]; int n; while((n=in.read(buffer))!=-1) out.write(buffer,0,n); session.fsync(out);
                    }
                    Intent callback=new Intent(getContext(),UpdateReceiver.class);
                    PendingIntent pending=PendingIntent.getBroadcast(getContext(),id,callback,PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT>=31?PendingIntent.FLAG_MUTABLE:0));
                    session.commit(pending.getIntentSender());
                } catch(Exception e) { installer.abandonSession(id); throw e; }
                result.put("permissionRequired",false);call.resolve(result);
            }catch(Exception e){call.reject(e.getMessage());}
        });
    }
}
