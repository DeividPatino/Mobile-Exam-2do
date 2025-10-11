package io.ionic.starter.chat;

import android.view.*;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.*;
import io.ionic.starter.R;

public class MessagesAdapter extends RecyclerView.Adapter<RecyclerView.ViewHolder> {
  private static final int IN = 0, OUT = 1;
  private final String myId;
  private final List<Message> items = new ArrayList<>();
  public MessagesAdapter(String myId){ this.myId = myId; }
  public void submit(List<Message> list){ items.clear(); items.addAll(list); notifyDataSetChanged(); }

  @Override public int getItemViewType(int pos) { return items.get(pos).from != null && items.get(pos).from.equals(myId) ? OUT : IN; }

  @NonNull
  @Override public RecyclerView.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int type) {
    int layout = type == OUT ? R.layout.item_message_out : R.layout.item_message_in;
    View v = LayoutInflater.from(parent.getContext()).inflate(layout, parent, false);
    return new VH(v);
  }

  @Override public void onBindViewHolder(@NonNull RecyclerView.ViewHolder holder, int pos) {
    ((VH)holder).txt.setText(items.get(pos).text);
    ((VH)holder).itemView.setLayoutDirection(getItemViewType(pos)==OUT ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
  }

  @Override public int getItemCount(){ return items.size(); }

  static class VH extends RecyclerView.ViewHolder { TextView txt; VH(View v){ super(v); txt = v.findViewById(R.id.txt);} }
}
