package mr.fst.mesnotes;

public class DonneeInvalide extends RuntimeException {

    private final String champ;

    public DonneeInvalide(String champ, String message) {
        super(message);
        this.champ = champ;
    }

    public String getChamp() { return champ; }
}
