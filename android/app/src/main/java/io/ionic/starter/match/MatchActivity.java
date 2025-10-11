package io.ionic.starter.match;

import android.os.Bundle;
import android.widget.ImageButton;
import androidx.appcompat.app.AppCompatActivity;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.DocumentSnapshot;
import com.google.firebase.firestore.FirebaseFirestore;
import com.yuyakaido.android.cardstackview.CardStackLayoutManager;
import com.yuyakaido.android.cardstackview.CardStackListener;
import com.yuyakaido.android.cardstackview.CardStackView;
import com.yuyakaido.android.cardstackview.Direction;
import java.util.*;
import io.ionic.starter.R;

public class MatchActivity extends AppCompatActivity {
  private CardStackView cardStackView;
  private CardStackLayoutManager manager;
  private ProfilesAdapter adapter;
  private FirebaseAuth auth;
  private FirebaseFirestore db;

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.activity_match);
    auth = FirebaseAuth.getInstance();
    db = FirebaseFirestore.getInstance();

    androidx.appcompat.widget.Toolbar toolbar = findViewById(R.id.toolbar);
    if (toolbar != null) {
      setSupportActionBar(toolbar);
      androidx.appcompat.app.ActionBar ab = getSupportActionBar();
      if (ab != null) {
        ab.setDisplayHomeAsUpEnabled(true);
        ab.setTitle("Match");
      }
      toolbar.setNavigationOnClickListener(v -> finish());
    }

    cardStackView = findViewById(R.id.card_stack_view);
    manager = new CardStackLayoutManager(this, new CardStackListener() {
      @Override public void onCardSwiped(Direction direction) {
        int pos = manager.getTopPosition() - 1;
        if (pos >= 0 && pos < adapter.getItems().size()) {
          Profile p = adapter.getItems().get(pos);
          if (direction == Direction.Right) onHeart(p);
        }
      }
      public void onCardDragging(Direction d, float r) {}
      public void onCardRewound() {}
      public void onCardCanceled() {}
      public void onCardAppeared(android.view.View v, int p) {}
      public void onCardDisappeared(android.view.View v, int p) {}
    });

    adapter = new ProfilesAdapter(new ArrayList<>());
    cardStackView.setLayoutManager(manager);
    cardStackView.setAdapter(adapter);

    ImageButton btnHeart = findViewById(R.id.btnHeart);
    btnHeart.setOnClickListener(v -> cardStackView.swipe());

    loadProfiles();
  }

  private void loadProfiles() {
    if (auth.getCurrentUser() == null) return;
    String uid = auth.getCurrentUser().getUid();
    db.collection("users")
      .limit(50)
      .get()
      .addOnSuccessListener(snap -> {
        List<Profile> list = new ArrayList<>();
        for (DocumentSnapshot d : snap.getDocuments()) {
          if (!uid.equals(d.getId())) list.add(Profile.fromDoc(d));
        }
        adapter.setItems(list);
        adapter.notifyDataSetChanged();
      });
  }

  private void onHeart(Profile p) {
    if (auth.getCurrentUser() == null) return;
    String myId = auth.getCurrentUser().getUid();
    db.collection("likes").document(myId + "_" + p.id)
      .set(new HashMap<String, Object>() {{
        put("from", myId);
        put("to", p.id);
        put("ts", com.google.firebase.firestore.FieldValue.serverTimestamp());
      }});

    db.collection("likes").document(p.id + "_" + myId).get()
      .addOnSuccessListener(doc -> {
        if (doc.exists()) {
          createOrOpenChat(p.id);
        }
      });
  }

  private void createOrOpenChat(String peerId) {
    String myId = auth.getCurrentUser().getUid();
    String chatId = myId.compareTo(peerId) < 0 ? myId + "_" + peerId : peerId + "_" + myId;
    Map<String, Object> chat = new HashMap<>();
    chat.put("users", Arrays.asList(myId, peerId));
    chat.put("updatedAt", com.google.firebase.firestore.FieldValue.serverTimestamp());
    db.collection("chats").document(chatId).set(chat, com.google.firebase.firestore.SetOptions.merge());

    android.content.Intent i = new android.content.Intent(this, io.ionic.starter.chat.ChatActivity.class);
    i.putExtra("chatId", chatId);
    i.putExtra("peerId", peerId);
    startActivity(i);
  }
}
