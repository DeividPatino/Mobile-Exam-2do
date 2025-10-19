package io.ionic.starter.chat;

import android.os.Bundle;
import android.widget.EditText;
import android.widget.ImageButton;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.RecyclerView;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.*;
import java.util.*;
import io.ionic.starter.R;

public class ChatActivity extends AppCompatActivity {
  private RecyclerView list;
  private EditText input;
  private MessagesAdapter adapter;
  private FirebaseAuth auth; private FirebaseFirestore db;
  private String chatId; private String peerId;

  @Override
  protected void onCreate(@Nullable Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setContentView(R.layout.activity_chat);
    androidx.appcompat.widget.Toolbar toolbar = findViewById(R.id.toolbar);
    if (toolbar != null) {
      setSupportActionBar(toolbar);
      androidx.appcompat.app.ActionBar ab = getSupportActionBar();
      if (ab != null) {
        ab.setDisplayHomeAsUpEnabled(true);
        ab.setTitle("Chat");
      }
      toolbar.setNavigationOnClickListener(v -> finish());
    }
    auth = FirebaseAuth.getInstance(); db = FirebaseFirestore.getInstance();
    chatId = getIntent().getStringExtra("chatId");
    if (chatId == null && auth.getCurrentUser()!=null) {
      String myId = auth.getCurrentUser().getUid();
      peerId = getIntent().getStringExtra("peerId");
      if (peerId != null && !peerId.isEmpty()) {
        chatId = myId.compareTo(peerId) < 0 ? myId + "_" + peerId : peerId + "_" + myId;
      }
    }
    // Fallback demo chatId to avoid crashes if no parameters provided
    if (chatId == null || chatId.isEmpty()) {
      chatId = "demo";
    }
    list = findViewById(R.id.recycler);
    input = findViewById(R.id.inputMsg);
    ImageButton btnSend = findViewById(R.id.btnSend);
    adapter = new MessagesAdapter(auth.getCurrentUser()!=null?auth.getCurrentUser().getUid():"");
    list.setAdapter(adapter);
    btnSend.setOnClickListener(v -> send());
    listenMessages();
  }

  private void send() {
    String text = input.getText().toString().trim();
    if (text.isEmpty() || auth.getCurrentUser()==null) return;
    Map<String, Object> msg = new HashMap<>();
    msg.put("from", auth.getCurrentUser().getUid());
    msg.put("text", text);
    msg.put("ts", FieldValue.serverTimestamp());
    db.collection("chats").document(chatId).collection("messages").add(msg)
      .addOnSuccessListener(r -> {
        db.collection("chats").document(chatId).set(
          new HashMap<String, Object>(){{ put("updatedAt", FieldValue.serverTimestamp()); }},
          SetOptions.merge()
        );
        input.setText("");
      });
  }

  private void listenMessages() {
    db.collection("chats").document(chatId).collection("messages")
      .orderBy("ts", Query.Direction.ASCENDING)
      .addSnapshotListener((snap, e) -> {
        if (snap == null) return;
        List<Message> data = new ArrayList<>();
        for (DocumentSnapshot d : snap.getDocuments()) data.add(Message.fromDoc(d));
        adapter.submit(data);
        list.smoothScrollToPosition(Math.max(adapter.getItemCount()-1, 0));
      });
  }
}
