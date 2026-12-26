package com.wayanime.app;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.widget.Toast;

import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.PlayerView;

import java.io.File;

/** مشغل التطبيق للحلقات المنزّلة (يخدم بلا إنترنت). */
public class PlayerActivity extends Activity {
    private ExoPlayer player;
    private PlayerView view;
    private long position;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (state != null) position = state.getLong("pos");
        view = new PlayerView(this);
        view.setBackgroundColor(0xFF000000);
        setContentView(view);
        setTitle(getIntent().getStringExtra("title"));
    }

    @Override
    protected void onStart() {
        super.onStart();
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        player = new ExoPlayer.Builder(this).setSeekBackIncrementMs(10000).setSeekForwardIncrementMs(10000).build();
        player.addListener(new Player.Listener() {
            @Override
            public void onPlayerError(PlaybackException e) {
                Toast.makeText(PlayerActivity.this, "تعذّر تشغيل الفيديو", Toast.LENGTH_LONG).show();
                finish();
            }
        });
        view.setPlayer(player);
        player.setMediaItem(MediaItem.fromUri(Uri.fromFile(new File(getIntent().getStringExtra("file")))));
        player.seekTo(position);
        player.prepare();
        player.play();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        out.putLong("pos", player != null ? player.getCurrentPosition() : position);
    }

    @Override
    protected void onStop() {
        if (player != null) {
            position = player.getCurrentPosition();
            player.release();
            player = null;
        }
        super.onStop();
    }
}
