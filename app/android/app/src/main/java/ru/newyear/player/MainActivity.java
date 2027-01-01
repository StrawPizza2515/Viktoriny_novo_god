package ru.newyear.player;

import android.app.Activity;
import android.content.Context;
import android.net.wifi.WifiManager;
import java.net.*;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.*;

public class MainActivity extends Activity {
    private ValueCallback<Uri[]> files;
    private final Map<String, Long> found = new ConcurrentHashMap<>();
    private DatagramSocket socket;

    public class Rooms {
        @JavascriptInterface public String rooms() {
            StringBuilder list = new StringBuilder();
            for (Map.Entry<String, Long> r : found.entrySet())
                if (System.currentTimeMillis() - r.getValue() < 5000) list.append(r.getKey()).append(',');
            return list.toString();
        }
    }

    private void listen() {
        WifiManager wifi = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
        WifiManager.MulticastLock lock = wifi.createMulticastLock("rooms");
        lock.acquire();
        new Thread(() -> {
            try {
                socket = new DatagramSocket(45455);
                byte[] data = new byte[64];
                while (true) {
                    DatagramPacket p = new DatagramPacket(data, data.length);
                    socket.receive(p);
                    String text = new String(p.getData(), 0, p.getLength());
                    if (text.matches("NY2027:\\d{4}")) found.put(text.substring(7), System.currentTimeMillis());
                }
            } catch (Exception e) { /* сокет закрыт */ }
        }).start();
    }

    @Override protected void onDestroy() {
        if (socket != null) socket.close();
        super.onDestroy();
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WebView web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.addJavascriptInterface(new Rooms(), "Android");
        listen();
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (files != null) files.onReceiveValue(null);
                files = cb;
                try { startActivityForResult(p.createIntent(), 1); }
                catch (Exception e) { files = null; return false; }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/phone.html");
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        if (request != 1 || files == null) return;
        files.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
        files = null;
    }
}
