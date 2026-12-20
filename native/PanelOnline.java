package com.panel.reader;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
import java.net.*;
import android.util.Base64;
@CapacitorPlugin(name="PanelOnline")
public class PanelOnline extends Plugin {
 private volatile boolean cancelled=false;
 private boolean busy=false;
 private File temp(){return new File(getContext().getCacheDir(),"panel-online.tmp");}
 @PluginMethod public void cancel(PluginCall c){cancelled=true;c.resolve();}
 @PluginMethod public synchronized void download(PluginCall c){if(busy){c.reject("Download already running");return;}busy=true;cancelled=false;new Thread(()->{HttpURLConnection conn=null;try{URL u=new URL(c.getString("url",""));long expected=c.getDouble("size",0.0).longValue();if(expected<=0||expected>157286400)throw new IOException("Invalid file size");for(int i=0;i<8;i++){String h=u.getHost();if(!u.getProtocol().equals("https")||!(h.equals("archive.org")||h.endsWith(".archive.org")))throw new IOException("Untrusted download redirect");conn=(HttpURLConnection)u.openConnection();conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(20000);conn.setReadTimeout(30000);int status=conn.getResponseCode();if(status>=300&&status<400){String next=conn.getHeaderField("Location");conn.disconnect();conn=null;if(next==null)throw new IOException("Missing redirect");u=new URL(u,next);continue;}if(status!=200)throw new IOException("Archive download HTTP "+status);break;}if(conn==null)throw new IOException("Too many redirects");long n=0;try(InputStream in=conn.getInputStream();FileOutputStream out=new FileOutputStream(temp())){byte[] buf=new byte[65536];int k;while((k=in.read(buf))!=-1){if(cancelled)throw new IOException("Download cancelled");n+=k;if(n>expected)throw new IOException("Unexpected download size");out.write(buf,0,k);}}if(n!=expected||cancelled)throw new IOException("Incomplete or cancelled download");c.resolve();}catch(Exception e){temp().delete();c.reject(e.toString());}finally{if(conn!=null)conn.disconnect();synchronized(this){busy=false;}}}).start();}
 @PluginMethod public void read(PluginCall c){try(RandomAccessFile f=new RandomAccessFile(temp(),"r")){long p=c.getDouble("offset",0.0).longValue();int n=c.getInt("length",0);if(p<0||n<0||n>1048576||p+n>f.length())throw new IOException("Invalid range");byte[] b=new byte[n];f.seek(p);f.readFully(b);JSObject o=new JSObject();o.put("data",Base64.encodeToString(b,Base64.NO_WRAP));c.resolve(o);}catch(Exception e){c.reject(e.toString());}}
 @PluginMethod public void clear(PluginCall c){temp().delete();c.resolve();}
}
