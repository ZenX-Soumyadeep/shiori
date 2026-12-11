package com.shiori.sentinel;

public final class SentinelProblem extends RuntimeException {
    public final int status;
    public final String code;
    public SentinelProblem(int status, String code) {
        super("Administrative request could not be completed."); this.status = status; this.code = code;
    }
    public static SentinelProblem credentials() { return new SentinelProblem(401, "INVALID_CREDENTIALS"); }
    public static SentinelProblem challenge() { return new SentinelProblem(401, "INVALID_CHALLENGE"); }
    public static SentinelProblem denied() { return new SentinelProblem(403, "ACCESS_DENIED"); }
}
