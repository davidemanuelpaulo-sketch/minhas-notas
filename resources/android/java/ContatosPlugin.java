package br.minhasnotas.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.provider.ContactsContract;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Abre a tela de novo contato do Android já preenchida; a pessoa escolhe a conta (Google) e salva. */
@CapacitorPlugin(name = "Contatos")
public class ContatosPlugin extends Plugin {
    @PluginMethod
    public void adicionar(PluginCall call) {
        Intent i = new Intent(ContactsContract.Intents.Insert.ACTION);
        i.setType(ContactsContract.RawContacts.CONTENT_TYPE);
        String nome = call.getString("nome", "");
        String tel = call.getString("telefone", "");
        String email = call.getString("email", "");
        String obs = call.getString("obs", "");
        if (!nome.isEmpty()) i.putExtra(ContactsContract.Intents.Insert.NAME, nome);
        if (!tel.isEmpty()) {
            i.putExtra(ContactsContract.Intents.Insert.PHONE, tel);
            i.putExtra(ContactsContract.Intents.Insert.PHONE_TYPE, ContactsContract.CommonDataKinds.Phone.TYPE_MOBILE);
        }
        if (!email.isEmpty()) i.putExtra(ContactsContract.Intents.Insert.EMAIL, email);
        if (!obs.isEmpty()) i.putExtra(ContactsContract.Intents.Insert.NOTES, obs);
        i.putExtra("finishActivityOnSaveCompleted", true);
        try {
            getActivity().startActivity(i);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("sem-app-de-contatos");
        }
    }
}
