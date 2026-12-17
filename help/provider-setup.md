---
title: STAR Secure provider setup guide
---
# STAR Secure provider setup guide

**Can our election organizers use their club accounts?** That’s the plan for a future service. The club would first approve a sign-in service, called an **identity provider**. It could then confirm which account signed in. The club would still decide who may manage each election.

This is a [Phase 5 design exercise](../GATES.md#gate-5). There is no sign-in form or live connection to configure here. If you’re exploring STAR Secure today, [try a practice ballot](../practice.html) without an account. If you’re a voter, see [how invitations would work](../QUESTIONS.md#q-38).

<a id="find-provider"></a>
## How would STAR Secure find the right sign-in page?

Imagine an Oak Club officer enters `lee@oak.example`. The part after the @ sign, `oak.example`, is the club’s **domain**. STAR Secure would look for a provider already approved for that club and domain.

| What STAR Secure finds | What Lee would see |
|---|---|
| One approved match | “Continue with Oak Club” and the expected sign-in address, `login.oak.example`. Lee can check the destination before continuing. |
| No approved match or an unclear match | An offer of help or another approved way to sign in. The message gives no indication whether Lee has an account. |
| A different provider suggested after setup | The suggested replacement stays unavailable pending review. Lee can ask the club for help. |

A domain helps locate the sign-in page. Anyone can type the club’s address. That alone proves neither identity nor permission to run a vote.

<a id="setup"></a>
## What would the club set up?

1. **Confirm who can make the request.** Check the representative’s authority to act for Oak Club and the club’s control of the domain. [Who checks the first officer’s authority?](../QUESTIONS.md#administrator-registration) That decision is still open.
2. **Identify the provider.** Record the club, domain and exact provider identifier, called the **issuer**. In this example the issuer is `https://login.oak.example`. Review a proposed replacement before allowing anyone to use it.
3. **Connect the two services.** Under [OpenID Connect](../GLOSSARY.md#oidc), the provider would register STAR Secure as an application. The club’s administrator would check the application identifier and the [exact return address](https://www.rfc-editor.org/rfc/rfc9700.html#section-2.1.1) where the provider sends the browser after sign-in.
4. **Check both directions.** [Follow Lee’s browser and the two servers](../testing/BPML.md#passkey). The provider must be reachable from both. If STAR Secure cannot [validate the signed response](https://openid.net/specs/openid-connect-core-1_0.html#IDTokenValidation) for the expected issuer, application and request, Lee stays signed out.
5. **Check the election role.** Look up the [current permissions](../QUESTIONS.md#active-account) for this account and election before each restricted action. Keep sign-in details out of ballots, receipts and public election records.

<a id="webfinger"></a>
## Could a club publish its provider address?

[WebFinger](https://openid.net/specs/openid-connect-discovery-1_0.html#IssuerDiscovery) lets a site ask a domain which provider it suggests. The answer can point to a different domain. In this exercise, the suggestion could help with setup. Only a previously approved connection could be used for sign-in.

There’s a privacy choice here. A lookup using Lee’s full address could disclose it to the service answering the query. Looking up an approved connection locally avoids sending that query. [Q-36](../QUESTIONS.md#organizer-sign-in) leaves external lookup, approval of changes and account recovery open.

<a id="handover"></a>
## What if a new treasurer takes over?

Suppose Lee leaves and Jo inherits the treasurer’s email address. STAR Secure would recognize an account by the [issuer and its account identifier](https://openid.net/specs/openid-connect-core-1_0.html#ClaimStability). Jo needs a separate grant of authority. If the club reuses the same account, sign-in alone cannot tell the two officers apart.

**Try two checks.** Revoke Lee’s role. Even an existing session should lose access to the club’s controls. Then let Jo sign in two ways and try to approve Jo’s own request to close the vote. [Check AT-07](../TESTS.md#at-07) calls for two distinct authorized people. The vote should stay open.

[Return to the organizer question](../QUESTIONS.md#organizer-sign-in) · [Start the first visit](../testing/BPML.md#first-visit)

## Acknowledgments

Thank you to the [Condorcet.Vote](https://condorcet.vote/en) team for the idea of starting with an organizer’s email domain. Their [sign-in page](https://condorcet.vote/sso/oidc), [provider setup guide](https://condorcet.vote/en/oidc-sign-in) and [WebFinger article](https://condorcet.vote/en/blog/self-service-oidc-sign-with-webfinger) inspired the Oak Club example.
