package com.panel.reader;
import android.content.Intent;
import android.net.Uri;
import android.database.Cursor;
import android.provider.OpenableColumns;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
@CapacitorPlugin(name="PanelFiles")
public class PanelFiles extends Plugin {
 @PluginMethod public void pick(PluginCall call){Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);startActivityForResult(call,i,"picked");}
 @ActivityCallback private void picked(PluginCall call,ActivityResult result){if(call==null)return;Intent data=result.getData();if(data==null||data.getData()==null){call.reject("No file selected");return;}try{Uri u=data.getData();getContext().getContentResolver().takePersistableUriPermission(u,Intent.FLAG_GRANT_READ_URI_PERMISSION);try(Cursor c=getContext().getContentResolver().query(u,new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE},null,null,null)){if(c==null||!c.moveToFirst()||c.isNull(1))throw new IOException("File size unavailable");JSObject o=new JSObject();o.put("uri",u.toString());o.put("name",c.getString(0));o.put("size",c.getLong(1));call.resolve(o);}}catch(Exception e){call.reject(e.toString());}}
 @PluginMethod public void read(PluginCall call){String uri=call.getString("uri","");long offset=call.getDouble("offset",0.0).longValue();int length=call.getInt("length",0);if(!uri.startsWith("content://")||offset<0||length<0||length>1048576){call.reject("Invalid range");return;}new Thread(()->{try(android.os.ParcelFileDescriptor fd=getContext().getContentResolver().openFileDescriptor(Uri.parse(uri),"r")){if(fd==null)throw new IOException("File unavailable");try(FileInputStream in=new FileInputStream(fd.getFileDescriptor())){in.getChannel().position(offset);byte[] bytes=new byte[length];int n=0;while(n<length){int k=in.read(bytes,n,length-n);if(k<0)throw new EOFException();n+=k;}JSObject o=new JSObject();o.put("data",Base64.encodeToString(bytes,Base64.NO_WRAP));call.resolve(o);}}catch(Exception e){call.reject(e.toString());}}).start();}
}
